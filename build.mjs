import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const tags=JSON.parse(fs.readFileSync('industries.json','utf8').replace(/^\uFEFF/,''))
const kinds={'民企':'私企','私企':'私企','国企':'央国企','央企':'央国企','央国企':'央国企','科研院所':'科研院所','外企':'外企'}
let jobs=[],seen=new Set()
for(const f of fs.readdirSync('data').filter(f=>f.endsWith('.json'))){
 for(const j of JSON.parse(fs.readFileSync('data/'+f,'utf8').replace(/^\uFEFF/,''))){
 for(const k of ['name','role','type','source','kind','industry'])if(!j[k])throw Error(f+' '+k)
 if(!['校招','社招'].includes(j.type))throw Error(j.type)
 for(const k of ['source','home','apply'])if(j[k]&&!/^https?:\/\//.test(j[k]))throw Error(j[k])
 let id=[j.name,j.role,j.type,j.city,j.year,j.source].join('|')
 if(seen.has(id))continue
 if(!kinds[j.kind]||!tags[j.name]?.length)throw Error('请核对单位性质和行业标签 '+j.name)
 seen.add(id);jobs.push({...j,kind:kinds[j.kind],tags:tags[j.name].join('、')})
 }}
jobs.sort((a,b)=>a.type.localeCompare(b.type,'en')||a.name.localeCompare(b.name,'zh'))
jobs.sort((a,b)=>Number(b.type==='校招')-Number(a.type==='校招'))
const directory=JSON.parse(fs.readFileSync('directory.json','utf8'))
const listed=JSON.parse(fs.readFileSync('listed.json','utf8'))
for(const j of [...directory,...jobs]){
 const d=listed[j.name]
 if(!d)continue
 Object.assign(j,d)
 if(!j.home && d.stockHome)j.home=d.stockHome
}
const published=new Set(jobs.map(j=>j.name))
const names=new Set()
const companies=directory.filter(j=>!published.has(j.name))
for(const j of companies){
 if(!j.name || names.has(j.name)||!j.tags||!j.directory)throw Error('名录字段不完整或重复 '+j.name)
 names.add(j.name)
 for(const u of [j.directory,j.home])if(u&&!/^https?:\/\//.test(u))throw Error(u)
}
console.log('单位总数',published.size+names.size)
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*COMPANIES*/',()=>JSON.stringify(companies).replaceAll('<','\\u003c')).replace('/*DATA*/',()=>JSON.stringify(jobs).replaceAll('<','\\u003c')))
console.log(jobs.length,new Set(jobs.map(j=>j.name)).size)
for(let k of ['type','kind','industry','degree','city'])console.log(k,[...new Set(jobs.map(j=>j[k]))].join('|'))
