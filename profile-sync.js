/* 当前显示画像的唯一桥接；示例只在内存传播，不写个人档案。 */
(function(root){
  function create(deliver){
    let current=null,signature;
    function publish(profile){
      const next=profile?structuredClone(profile):null;
      const key=JSON.stringify(next);
      if(key===signature)return;
      current=next;signature=key;deliver(structuredClone(current));
    }
    return {publish,replay:()=>deliver(structuredClone(current))};
  }
  root.InternProfileSync={create};
})(typeof window==='undefined'?globalThis:window);
