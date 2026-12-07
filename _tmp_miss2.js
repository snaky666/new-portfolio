const fs=require('fs');
const base='C:/Users/madhi/OneDrive/Bureau/novaweb';
const dictFile=fs.readFileSync(base+'/assets/js/lang-ar.js','utf8');
const dict={};
const keyRe=/"((?:\\.|[^"\\])*)"\s*:/g; let m; while((m=keyRe.exec(dictFile))) dict[m[1]]=1;
for (const f of ['services.html','start-project.html','faq.html','process.html','contact.html','work.html','service.html']){
  const html=fs.readFileSync(base+'/'+f,'utf8');
  const re=/data-en="([^"]+)"/g; const miss=[];
  while((m=re.exec(html))){ const k=m[1]; if(!dict[k] && !miss.includes(k)) miss.push(k); }
  console.log('###'+f+' '+miss.length);
  miss.forEach(x=>console.log(x));
}
