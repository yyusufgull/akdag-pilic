// Run with playwright-core and three@0.160.1 installed. Edge renders the offline frames.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage();
 const three=path.dirname(require.resolve('three'));
 const files={'/models.mjs':path.join(__dirname,'models.mjs'),'/three.mjs':path.join(three,'three.module.min.js'),'/RoundedBoxGeometry.js':path.join(three,'../examples/jsm/geometries/RoundedBoxGeometry.js')};
 await page.route('http://localhost/**',route=>{
   const file=files[new URL(route.request().url()).pathname];
   return route.fulfill(file?{contentType:'text/javascript',body:fs.readFileSync(file,'utf8').replace("from 'three'","from './three.mjs'")}:{contentType:'text/html',body:'<!doctype html>'})
 });
 await page.goto('http://localhost/');
 for(const name of process.argv.length>2?process.argv.slice(2):['roast','whole','fillets','wings','truck','pin']){
 const data=await page.evaluate(async n=>(await import('/models.mjs')).render(n),name);
 fs.writeFileSync(path.join(__dirname,'../assets/3d',name+'.webp'),Buffer.from(data,'base64'));
 console.log(name,data.length*.75)
 }
 }finally{await browser.close()}
})();

