const { boot } = require('./harness');
const fs=require('fs');
const { B, els, ctx } = boot('DATA,byId,renderLineage', { svgCapture:true });
const out={};
for(const id of process.argv.slice(2)){
  B.renderLineage(B.byId[id]);
  out[id]={vb:els.cmap._vb, svg:ctx.__SVG, title:B.byId[id].title};
}
fs.writeFileSync('svg_dump.json',JSON.stringify(out,null,1));
console.log('덤프:',Object.keys(out).join(', '));
