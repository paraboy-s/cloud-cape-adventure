// Cloud Cape. The only page comes from the executable's RCDATA and uses a persistent local profile.
#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <commdlg.h>
#include <wrl.h>
#include <algorithm>
#include <string>
using std::min;
#include <vector>
#include "WebView2.h"
using Microsoft::WRL::ComPtr;
using Microsoft::WRL::Callback;
using std::wstring;
constexpr wchar_t TITLE[]=L"云岬物语 · 九岛邮路";
constexpr wchar_t GAME[]=L"https://cloudcape.invalid/index.html";
#ifdef TEST_CLOUDCAPE
constexpr wchar_t CLS[]=L"CloudCape.Test.A1";
#else
constexpr wchar_t CLS[]=L"CloudCape.Islands.A1";
#endif
constexpr UINT INITERR=WM_APP+1,TOGGLE=WM_APP+2,HELPBOX=WM_APP+3,SELECTSAVE=WM_APP+4;
constexpr UINT SYSHELP=0x1840;
HINSTANCE app;
HWND host;
ComPtr<ICoreWebView2Environment> env;
ComPtr<ICoreWebView2Controller> controller;
ComPtr<ICoreWebView2> web;
ComPtr<ICoreWebView2DownloadStartingEventArgs> saveRequest;
ComPtr<ICoreWebView2Deferral> saveHold;
bool fullscreen=false,domFull=false,failed=false,dialog=false;
WINDOWPLACEMENT before={};
LONG_PTR oldStyle=0;
int result=0;
using Bytes=std::vector<BYTE>;
Bytes embedded(int id){
 auto res=FindResourceW(app,MAKEINTRESOURCEW(id),RT_RCDATA);
 if(!res)return {};
 auto len=SizeofResource(app,res);
 auto p=static_cast<const BYTE*>(LockResource(LoadResource(app,res)));
 return (p&&len)?Bytes(p,p+len):Bytes{};
}
wstring utf(const Bytes& data){
 int length=MultiByteToWideChar(CP_UTF8,0,(LPCCH)data.data(),static_cast<int>(data.size()),nullptr,0);
 wstring r(length,L'\0');
 if(length)MultiByteToWideChar(CP_UTF8,0,(LPCCH)data.data(),static_cast<int>(data.size()),r.data(),length);
 return r;
}
void abortLaunch(HRESULT hr){
 if(host&&!failed){failed=true;PostMessageW(host,INITERR,static_cast<WPARAM>(hr),0);}
}
void refocus(){
 if(controller&&host&&!IsIconic(host)&&GetForegroundWindow()==host)
  controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
}
void resize(){
 if(!controller||!host)return;
 if(IsIconic(host)){controller->put_IsVisible(FALSE);return;}
 RECT area{};
 GetClientRect(host,&area);
 controller->put_Bounds(area);controller->put_IsVisible(TRUE);
}
void goFull(bool wanted){
 if(fullscreen==wanted||!host)return;
 fullscreen=wanted;
 if(wanted){
  before.length=sizeof(before);
  GetWindowPlacement(host,&before);
  oldStyle=GetWindowLongPtrW(host,GWL_STYLE);
  MONITORINFO m{};m.cbSize=sizeof(m);
  GetMonitorInfoW(MonitorFromWindow(host,MONITOR_DEFAULTTONEAREST),&m);
  SetWindowLongPtrW(host,GWL_STYLE, (oldStyle&~static_cast<LONG_PTR>(WS_OVERLAPPEDWINDOW))|WS_POPUP);
  auto r=m.rcMonitor;
  SetWindowPos(host,HWND_TOP,r.left,r.top,r.right-r.left,r.bottom-r.top,SWP_FRAMECHANGED|SWP_NOOWNERZORDER);
 }else{
  SetWindowLongPtrW(host,GWL_STYLE,oldStyle);
  SetWindowPlacement(host,&before);
  SetWindowPos(host,nullptr,0,0,0,0,SWP_FRAMECHANGED|SWP_NOMOVE|SWP_NOSIZE|SWP_NOZORDER|SWP_NOOWNERZORDER);
 }
 resize();refocus();
}
INT_PTR CALLBACK Info(HWND dlg,UINT msg,WPARAM w,LPARAM){
 if(msg==WM_INITDIALOG){
  auto s=utf(embedded(103));
  SetDlgItemTextW(dlg,201,s.c_str());
  SetFocus(GetDlgItem(dlg,IDOK));return FALSE;
 }
 if(msg==WM_CLOSE||(msg==WM_COMMAND&&(LOWORD(w)==IDOK||LOWORD(w)==IDCANCEL))){
  EndDialog(dlg,0);return TRUE;
 }
 return FALSE;
}
wstring pickOutput(bool html){
 wchar_t dest[32768]={};
 wcscpy_s(dest,html?L"云岬物语-九岛邮路.html":L"云岬物语-存档.json");
 OPENFILENAMEW o{};o.lStructSize=sizeof(o);o.hwndOwner=host;
 o.lpstrTitle=html?L"保存备用网页版":L"导出云岬物语存档";
 o.lpstrFilter=html?L"离线游戏 (*.html)\0*.html\0\0":L"游戏存档 (*.json)\0*.json\0\0";
 o.lpstrDefExt=html?L"html":L"json";
 o.lpstrFile=dest;o.nMaxFile=ARRAYSIZE(dest);
 o.Flags=OFN_OVERWRITEPROMPT|OFN_PATHMUSTEXIST|OFN_NOCHANGEDIR|OFN_NOREADONLYRETURN|OFN_EXPLORER;
 if(!GetSaveFileNameW(&o))return {};
 if(_wcsicmp(PathFindExtensionW(dest),html?L".html":L".json")){
  MessageBoxW(host,html?L"请使用 .html 后缀。":L"请使用 .json 后缀。",TITLE,MB_OK|MB_ICONINFORMATION);return {};
 }
 return dest;
}
#ifndef TEST_CLOUDCAPE
void fallback(HRESULT hr){
 wchar_t desc[420]={};
 swprintf_s(desc,L"无法启动游戏窗口（错误 0x%08X）。请检查 Microsoft Edge WebView2 运行时和本地存储空间。\n\n要保存一份离线网页版吗？保存后用 Edge 或 Chrome 打开即可。网页版和桌面版各自保存进度。",static_cast<unsigned>(hr));
 if(MessageBoxW(host,desc,TITLE,MB_YESNO|MB_ICONINFORMATION)==IDYES){
  auto path=pickOutput(true);if(path.empty())return;
  auto game=embedded(104);
  if(game.empty())return;
  HANDLE f=CreateFileW(path.c_str(),GENERIC_WRITE,0,nullptr,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
  DWORD written=0;
  bool ok=f!=INVALID_HANDLE_VALUE&&WriteFile(f,game.data(),static_cast<DWORD>(game.size()),&written,nullptr)&&written==game.size();
  if(f!=INVALID_HANDLE_VALUE)CloseHandle(f);
  if(!ok)MessageBoxW(host,L"文件未保存，请检查目标文件夹是否可写。",TITLE,MB_OK|MB_ICONWARNING);
 }
}
#endif
void finishDownload(const wstring& path){
 if(!saveRequest||!saveHold)return;
 if(path.empty()||FAILED(saveRequest->put_ResultFilePath(path.c_str())))saveRequest->put_Cancel(TRUE);
 saveRequest->put_Handled(TRUE);
 saveHold->Complete();saveHold.Reset();saveRequest.Reset();
}
#ifdef TEST_CLOUDCAPE
#include "test.inc"
#endif
HRESULT deliver(ICoreWebView2*,ICoreWebView2WebResourceRequestedEventArgs* args){
 ComPtr<ICoreWebView2WebResourceRequest> req;
 if(FAILED(args->get_Request(&req)))return E_FAIL;
 LPWSTR raw=nullptr;req->get_Uri(&raw);wstring uri=raw?raw:L"";CoTaskMemFree(raw);
 bool ok=uri==GAME;
 ComPtr<IStream> buffer;
 if(ok){
  const Bytes game=embedded(102);
  if(game.empty()){abortLaunch(E_FAIL);return E_FAIL;}
  buffer.Attach(SHCreateMemStream(game.data(),static_cast<UINT>(game.size())));
  if(!buffer){abortLaunch(E_OUTOFMEMORY);return E_OUTOFMEMORY;}
 }
 ComPtr<ICoreWebView2WebResourceResponse> r;
 auto hr=env->CreateWebResourceResponse(buffer.Get(),ok?200:404,ok?L"OK":L"Not Found",
  L"Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", &r);
 if(SUCCEEDED(hr))hr=args->put_Response(r.Get());
 if(FAILED(hr))abortLaunch(hr);
 return hr;
}
HRESULT keyboard(ICoreWebView2Controller*,ICoreWebView2AcceleratorKeyPressedEventArgs* e){
 UINT key=0;e->get_VirtualKey(&key);
 COREWEBVIEW2_KEY_EVENT_KIND kind{};e->get_KeyEventKind(&kind);
 INT p=0;e->get_KeyEventLParam(&p);
 bool down=kind==COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN||kind==COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN;
 if(key==VK_F11||key==VK_F1){
  if(down&&!(p&0x40000000))PostMessageW(host,key==VK_F11?TOGGLE:HELPBOX,0,0);
  e->put_Handled(TRUE);
 }
 if(key==VK_F4&&(p&0x20000000)&&down){
  PostMessageW(host,WM_CLOSE,0,0);e->put_Handled(TRUE);
 }
 return S_OK;
}
HRESULT exporting(ICoreWebView2*,ICoreWebView2DownloadStartingEventArgs* args){
 ComPtr<ICoreWebView2DownloadOperation> item;
 LPWSTR url=nullptr;
 if(SUCCEEDED(args->get_DownloadOperation(&item))&&item)item->get_Uri(&url);
 bool valid=url&&wcsncmp(url,L"blob:https://cloudcape.invalid/",wcslen(L"blob:https://cloudcape.invalid/"))==0;
 CoTaskMemFree(url);
 if(!valid||saveRequest||FAILED(args->GetDeferral(&saveHold))){args->put_Cancel(TRUE);return S_OK;}
 saveRequest=args;
 PostMessageW(host,SELECTSAVE,0,0);
 return S_OK;
}
HRESULT navigationDone(ICoreWebView2*,ICoreWebView2NavigationCompletedEventArgs* e){
 BOOL ok=FALSE;e->get_IsSuccess(&ok);
 if(!ok){
  COREWEBVIEW2_WEB_ERROR_STATUS reason{};e->get_WebErrorStatus(&reason);
  if(reason!=COREWEBVIEW2_WEB_ERROR_STATUS_OPERATION_CANCELED)abortLaunch(E_FAIL);
 }else{
  KillTimer(host,10);refocus();
#ifdef TEST_CLOUDCAPE
  testLaunch();
#endif
 }
 return S_OK;
}
HRESULT setupController(HRESULT status,ICoreWebView2Controller* created){
 if(!host)return S_OK;
 if(FAILED(status)||!created){abortLaunch(status);return S_OK;}
 controller=created;
 HRESULT hr=controller->get_CoreWebView2(&web);
 if(FAILED(hr)||!web){abortLaunch(hr);return S_OK;}
 ComPtr<ICoreWebView2Settings> settings;
 if(SUCCEEDED(web->get_Settings(&settings))){
  settings->put_AreDefaultContextMenusEnabled(FALSE);
  settings->put_IsStatusBarEnabled(FALSE);
  settings->put_AreDevToolsEnabled(FALSE);
  settings->put_IsZoomControlEnabled(FALSE);
  settings->put_AreHostObjectsAllowed(FALSE);
  settings->put_IsWebMessageEnabled(FALSE);
  ComPtr<ICoreWebView2Settings3> s3;
  if(SUCCEEDED(settings.As(&s3)))s3->put_AreBrowserAcceleratorKeysEnabled(FALSE);
 }
 EventRegistrationToken t{};
 controller->add_AcceleratorKeyPressed(Callback<ICoreWebView2AcceleratorKeyPressedEventHandler>(keyboard).Get(),&t);
 web->add_NewWindowRequested(Callback<ICoreWebView2NewWindowRequestedEventHandler>(
  [](ICoreWebView2*,ICoreWebView2NewWindowRequestedEventArgs* e)->HRESULT{e->put_Handled(TRUE);return S_OK;}).Get(),&t);
 web->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
  [](ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs* e)->HRESULT{
   LPWSTR u=nullptr;e->get_Uri(&u);
   if(!u||wcscmp(GAME,u))e->put_Cancel(TRUE);
   CoTaskMemFree(u);return S_OK;
  }).Get(),&t);
 web->add_ContainsFullScreenElementChanged(Callback<ICoreWebView2ContainsFullScreenElementChangedEventHandler>(
  [](ICoreWebView2* w,IUnknown*)->HRESULT{BOOL v=FALSE;w->get_ContainsFullScreenElement(&v);domFull=!!v;goFull(domFull);return S_OK;}).Get(),&t);
 ComPtr<ICoreWebView2_4> w4;
 if(SUCCEEDED(web.As(&w4)))w4->add_DownloadStarting(Callback<ICoreWebView2DownloadStartingEventHandler>(exporting).Get(),&t);
 web->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(navigationDone).Get(),&t);
 hr=web->AddWebResourceRequestedFilter(L"https://cloudcape.invalid/*",COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL);
 if(SUCCEEDED(hr))hr=web->add_WebResourceRequested(Callback<ICoreWebView2WebResourceRequestedEventHandler>(deliver).Get(),&t);
 resize();refocus();
 if(SUCCEEDED(hr))hr=web->Navigate(GAME);
 if(FAILED(hr))abortLaunch(hr);
 return S_OK;
}
HRESULT readyEnvironment(HRESULT hr,ICoreWebView2Environment* created){
 if(!host)return S_OK;
 if(FAILED(hr)||!created){abortLaunch(hr);return S_OK;}
 env=created;
 hr=env->CreateCoreWebView2Controller(host,Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(setupController).Get());
 if(FAILED(hr))abortLaunch(hr);
 return S_OK;
}
void startEngine(){
 wstring dir;
#ifdef TEST_CLOUDCAPE
 dir=testDir();
#else
 PWSTR path=nullptr;
 auto err=SHGetKnownFolderPath(FOLDERID_LocalAppData,KF_FLAG_CREATE,nullptr,&path);
 if(FAILED(err)||!path){abortLaunch(err);return;}
 dir=wstring(path)+L"\\CloudCape\\NineIsles\\Player";CoTaskMemFree(path);
#endif
 auto code=SHCreateDirectoryExW(host,dir.c_str(),nullptr);
 if(code!=ERROR_SUCCESS&&code!=ERROR_ALREADY_EXISTS&&code!=ERROR_FILE_EXISTS){abortLaunch(HRESULT_FROM_WIN32(code));return;}
 auto hr=CreateCoreWebView2EnvironmentWithOptions(nullptr,dir.c_str(),nullptr,
  Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(readyEnvironment).Get());
 if(FAILED(hr))abortLaunch(hr);
}
void splash(HWND h){
 PAINTSTRUCT p{};HDC dc=BeginPaint(h,&p);
 RECT client{};GetClientRect(h,&client);
 HBRUSH bg=CreateSolidBrush(RGB(22,62,79));FillRect(dc,&client,bg);DeleteObject(bg);
 int y=client.bottom/2,s=MulDiv(96,GetDpiForWindow(h),96);
 HICON icon=static_cast<HICON>(LoadImageW(app,MAKEINTRESOURCEW(101),IMAGE_ICON,s,s,LR_DEFAULTCOLOR));
 if(icon){DrawIconEx(dc,(client.right-s)/2,y-s,icon,s,s,0,nullptr,DI_NORMAL);DestroyIcon(icon);}
 SetBkMode(dc,TRANSPARENT);SetTextColor(dc,RGB(255,231,173));
 auto font=CreateFontW(-s/5,0,0,0,FW_SEMIBOLD,FALSE,FALSE,FALSE,DEFAULT_CHARSET,OUT_DEFAULT_PRECIS,CLIP_DEFAULT_PRECIS,CLEARTYPE_QUALITY,DEFAULT_PITCH,L"Microsoft YaHei UI");
 auto old=SelectObject(dc,font);client.top=y+s/4;
 DrawTextW(dc,L"云岬物语  ·  正在展开航图…",-1,&client,DT_CENTER|DT_SINGLELINE);
 SelectObject(dc,old);DeleteObject(font);
 EndPaint(h,&p);
}
LRESULT CALLBACK events(HWND h,UINT m,WPARAM wp,LPARAM lp){
 switch(m){
  case WM_ERASEBKGND:return 1;
  case WM_PAINT:splash(h);return 0;
  case WM_SIZE:resize();return 0;
  case WM_SETFOCUS:refocus();return 0;
  case WM_MOVE:if(controller)controller->NotifyParentWindowPositionChanged();return 0;
  case WM_DPICHANGED:{
   const auto p=reinterpret_cast<RECT*>(lp);
   if(!fullscreen)SetWindowPos(h,nullptr,p->left,p->top,p->right-p->left,p->bottom-p->top,SWP_NOACTIVATE|SWP_NOZORDER);
   resize();return 0;
  }
  case WM_GETMINMAXINFO:{auto p=reinterpret_cast<MINMAXINFO*>(lp);p->ptMinTrackSize={730,480};return 0;}
  case WM_SYSCOMMAND:
   if((wp&0xfff0)==SC_KEYMENU&&lp==0)return 0;
   if((wp&0xfff0)==SYSHELP){PostMessageW(h,HELPBOX,0,0);return 0;}
   break;
  case TOGGLE:
   if(domFull&&web)web->ExecuteScript(L"if(document.fullscreenElement)document.exitFullscreen()",nullptr);
   else goFull(!fullscreen);
   return 0;
  case SELECTSAVE:{
#ifdef TEST_CLOUDCAPE
   finishDownload(testSave());
#else
   auto path=pickOutput(false);finishDownload(path);
#endif
   refocus();return 0;
  }
  case HELPBOX:
   if(!dialog){
    dialog=true;
    if(web)web->ExecuteScript(L"if(document.pointerLockElement)document.exitPointerLock()",nullptr);
    DialogBoxW(app,MAKEINTRESOURCEW(105),h,Info);dialog=false;refocus();
   }
   return 0;
  case WM_TIMER:
   if(wp==10){KillTimer(h,10);abortLaunch(HRESULT_FROM_WIN32(ERROR_TIMEOUT));return 0;}
#ifdef TEST_CLOUDCAPE
   testTick(wp);
#endif
   return 0;
  case INITERR:
#ifdef TEST_CLOUDCAPE
   testError((HRESULT)wp);
#else
   fallback(static_cast<HRESULT>(wp));
#endif
   result=2;DestroyWindow(h);return 0;
  case WM_DESTROY:
   finishDownload({});host=nullptr;
   if(controller)controller->Close();
   web.Reset();controller.Reset();env.Reset();
   PostQuitMessage(result);return 0;
 }
 return DefWindowProcW(h,m,wp,lp);
}
int APIENTRY wWinMain(HINSTANCE instance,HINSTANCE,LPWSTR,int show){
 app=instance;
 if(FAILED(OleInitialize(nullptr)))return 1;
 HANDLE lock=CreateMutexW(nullptr,FALSE,CLS);
 if(lock&&GetLastError()==ERROR_ALREADY_EXISTS){
  HWND h=FindWindowW(CLS,nullptr);
  if(h){if(IsIconic(h))ShowWindow(h,SW_RESTORE);SetForegroundWindow(h);}
  CloseHandle(lock);OleUninitialize();return 0;
 }
 WNDCLASSEXW wc{};wc.cbSize=sizeof(wc);
 wc.lpfnWndProc=events;wc.hInstance=app;wc.lpszClassName=CLS;
 wc.hIcon=LoadIconW(app,MAKEINTRESOURCEW(101));
 wc.hIconSm=static_cast<HICON>(LoadImageW(app,MAKEINTRESOURCEW(101),IMAGE_ICON,16,16,LR_SHARED));
 wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
 if(!RegisterClassExW(&wc))return 1;
 RECT desk{};SystemParametersInfoW(SPI_GETWORKAREA,0,&desk,0);
 int sw=desk.right-desk.left,sh=desk.bottom-desk.top;
 int width=min(static_cast<int>(GetDpiForSystem()*13.7),int(sw*.92));
 int height=min(static_cast<int>(width*.63),int(sh*.93));
 host=CreateWindowExW(0,CLS,TITLE,WS_OVERLAPPEDWINDOW|WS_CLIPCHILDREN,desk.left+(sw-width)/2,desk.top+(sh-height)/2,width,height,nullptr,nullptr,app,nullptr);
 if(!host)return 1;
 auto menu=GetSystemMenu(host,FALSE);
 AppendMenuW(menu,MF_SEPARATOR,0,nullptr);AppendMenuW(menu,MF_STRING,SYSHELP,L"玩法与许可\tF1");
 ShowWindow(host,show);UpdateWindow(host);
 SetTimer(host,10,50000,nullptr);startEngine();
 MSG message{};
 while(GetMessageW(&message,nullptr,0,0)>0){TranslateMessage(&message);DispatchMessageW(&message);}
 if(lock)CloseHandle(lock);
 OleUninitialize();return static_cast<int>(message.wParam);
}
