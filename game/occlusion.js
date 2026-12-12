// Precompute short-range occlusion on the static mesh to soften the contacts between miniature parts.
function occlusion(obj){
 const geom=obj.children.filter(o=>o.isMesh&&o.geometry.attributes.color&&o.geometry.attributes.position.count>400).map(o=>o.geometry);
 let n=0;
 for(let g of geom)n+=g.attributes.position.count;
 const S=208,L=16,off=L*.5;
 let field=new Float32Array(S*S*S),inds=[];
 for(let g of geom){
   let a=g.attributes.position.array,idx=g.index.array;
   for(let j=0;j<idx.length;j+=3){
    const t=idx[j]*3,u=idx[j+1]*3,v=idx[j+2]*3;
    const x=a[t],y=a[t+1],z=a[t+2],p=a[u]-x,q=a[u+1]-y,r=a[u+2]-z,k=a[v]-x,l=a[v+1]-y,m=a[v+2]-z;
    const A=.5*L*L*sqrt((q*m-r*l)**2+(r*k-p*m)**2+(p*l-q*k)**2);
    let count=min(32,Math.ceil(sqrt(2*A)));
    if(count<1)continue;
    const contrib=A/(count*(count+1)*.5);
    for(let f=0;f<count;f++)for(let h=0;h<count-f;h++){
     let b=(f+.33333)/count,c=(h+.33333)/count;
     const xx=~~(104+(x+p*b+k*c)*L),yy=~~(83+(y+q*b+l*c)*L),zz=~~(104+(z+r*b+m*c)*L);
     field[(xx*S+yy)*S+zz]+=contrib
    }
   }
 }
 const A=S*S;
 for(let x=0;x<S;x++)for(let y=0;y<S;y++){
  let sum=0;
  for(let z=0;z<S;z++){
    let i=x*A+y*S+z;
    sum+=min(2.,field[i]);
    field[i]=sum+(y?field[i-S]:0)
  }
 }
 for(let i=A;i<field.length;i++)field[i]+=field[i-A];
 const density=(x,y,z,r)=>{
  const at=x*A+y*S+z,l=r*A,m=r*S;
  return (field[at+l+m+r]-field[at+l+m-r]-field[at+l-m+r]+field[at+l-m-r]-field[at-l+m+r]+field[at-l+m-r]+field[at-l-m+r]-field[at-l-m-r])/(4*r*r)
 };
 for(let g of geom){
   let {color:c,position:p,normal:n}=g.attributes;
   for(let i=0;i<p.count;i++){
    const x=~~(104+p.getX(i)*L),y=~~(83+p.getY(i)*L),z=~~(104+p.getZ(i)*L);
    let a=density(x,y,z,3),b=density(x,y,z,8);
    let ao=.177*max(0,min(2.65,a-1.05))+.169*max(0,min(2.26,b-1.14));
    if(!Number.isFinite(ao))continue;
    ao=min(.59,ao);
    c.setXYZ(i,c.getX(i)*(1-ao),c.getY(i)*(1-ao*.94),c.getZ(i)*(1-ao*.72));
   }
 }
}
occlusion(land);
