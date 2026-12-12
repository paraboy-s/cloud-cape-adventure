// Included in the local QA executable only. The distributable contains no automation logic.
#include <fstream>
#include <filesystem>
namespace fs=std::filesystem;
wstring cwdQA=fs::current_path().wstring();
bool repeatQA=wcsstr(GetCommandLineW(),L"reopen")!=nullptr;
wstring suffix(){return repeatQA?L"reopen":L"fresh";}
wstring testDir(){return cwdQA+L"\\qa-cache\\测试 玩家 1";}
wstring testSave(){return cwdQA+L"\\测试存档 "+suffix()+L".json";}
void logQA(wstring info){
 std::ofstream s(fs::path(L"probe-"+suffix()+L".txt"),std::ios::app);
 int size=WideCharToMultiByte(CP_UTF8,0,info.c_str(),-1,nullptr,0,nullptr,nullptr);
 std::string b(size,'\0');WideCharToMultiByte(CP_UTF8,0,info.c_str(),-1,b.data(),size,nullptr,nullptr);
 s<<b.c_str()<<'\n';
}
void testError(HRESULT code){logQA(L"ERROR "+std::to_wstring(code));}
void shot(const wstring& name){
 ComPtr<IStream> f;
 auto hr=SHCreateStreamOnFileEx((name+L".png").c_str(),STGM_CREATE|STGM_WRITE|STGM_SHARE_EXCLUSIVE,FILE_ATTRIBUTE_NORMAL,TRUE,nullptr,&f);
 if(SUCCEEDED(hr))web->CapturePreview(COREWEBVIEW2_CAPTURE_PREVIEW_IMAGE_FORMAT_PNG,f.Get(),
  Callback<ICoreWebView2CapturePreviewCompletedHandler>([f,name](HRESULT n)->HRESULT{logQA(L"Captured "+name+L" "+std::to_wstring(n));return S_OK;}).Get());
}
void evalQA(const wchar_t* script){
 web->ExecuteScript(script,Callback<ICoreWebView2ExecuteScriptCompletedHandler>([](HRESULT hr,LPCWSTR value)->HRESULT{
   if(FAILED(hr))testError(hr);
   logQA(value?value:L"undefined");return S_OK;
 }).Get());
}
void testLaunch(){
 logQA(L"navigation ok");
 evalQA(LR"JS((()=>{window.errorlog=[];window.addEventListener("error",e=>window.errorlog.push(e.message));window.q=s=>document.querySelector(s);window.saveData=()=>JSON.parse(localStorage.getItem("cloudcape-nine-isles-v1"));return [document.title,location.href,q('main').dataset.ready,q('#tip').innerText,document.visibilityState,q('#start').textContent,saveData()?.started,innerWidth,innerHeight]})())JS");
 SetTimer(host,21,2000,nullptr);
}
void testTick(WPARAM stage){
 KillTimer(host,stage);
 switch(stage){
  case 21:
   evalQA(LR"JS([q('main').dataset.zone,q('main').dataset.ready,q('#nextStep').textContent,saveData()?.started,q('#splash').hidden,q('#splash').innerText,document.visibilityState,window.errorlog])JS");
   shot(L"preview-"+suffix());SetTimer(host,22,800,nullptr);break;
  case 22:
   evalQA(LR"JS((()=>{try{q('#start').click();let btn=q('[data-a="accept"]');if(btn)btn.click();q('#tabs [data-val="bag"]').click();q('[data-a="save"]').click();return [saveData().started,!!btn,q('#sheetBody').textContent.slice(-90),q('#sheetFoot').textContent]}catch(e){return e.message}})())JS");
   SetTimer(host,23,1500,nullptr);break;
  case 23:
   shot(L"pack-"+suffix());evalQA(L"window.errorlog");SetTimer(host,24,1200,nullptr);break;
  case 24:
   evalQA(LR"JS((()=>{q('#tabs [data-val="map"]').click();return [!!q('[data-a="fly"]'),q('#sheetBody').textContent.slice(-60)]})())JS");
   SetTimer(host,25,800,nullptr);break;
  case 25:
   if(fs::exists(testSave()))logQA(L"verified download");
   else logQA(L"no download");
   PostMessageW(host,WM_CLOSE,0,0);break;
 }
}
