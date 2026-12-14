import { copyFile, readFile, mkdir, rm, writeFile } from 'node:fs/promises';
const dirs=['light-window','frost-vent','dose-budget'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist');
for(const file of ['index.html','atrium.css','rime-atrium-ui.js','LICENSE','llm.txt','llms.txt','ACCESSIBILITY.md','README.md','SECURITY.md','CHANGELOG.md','CONTRIBUTING.md','RELEASE.md','NOTICE'])await copyFile(file,'dist/'+file);
await mkdir('dist/docs/visuals',{recursive:true});
for(const file of ['INTERACTION.md','VERIFICATION.md','visuals/clock-study.png'])await copyFile('docs/'+file,'dist/docs/'+file);
await writeFile('dist/.nojekyll','');
const sha=process.env.GITHUB_SHA??null;
if(sha!==null && !/^[0-9a-f]{40}$/.test(sha))throw new Error('Invalid GITHUB_SHA');
const {version}=JSON.parse(await readFile('package.json','utf8'));
await writeFile('dist/version.json',JSON.stringify({version,sha})+'\n');
for(const slug of dirs){
  await mkdir('dist/'+slug);
  for(const file of ['index.html','README.md',slug+'.js'])await copyFile(slug+'/'+file,'dist/'+slug+'/'+file);
}
