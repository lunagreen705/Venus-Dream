'use strict';
// Minimal actual verified dynamic road display label; no raw author editor,
// unsupported scout variant, command enablement or author metadata crosses.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const ID='road.variant3';
const EXPECTED_VARIANT={when:{$get:'flags.shortcut'},choice:'road.02',labelId:{$if:[{$get:'flags.scout'},'road.variant4',ID]}};
function roadRow(book){
 assert(book?.format==='venus-dream'&&book.schemaVersion===1&&Array.isArray(book?.content?.scenes),'invalid road source envelope');
 const rows=book.content.scenes.filter(x=>x?.id==='road');assert.equal(rows.length,1,'missing or duplicate road scene');
 const road=rows[0];assert.equal(road.choices.filter(x=>x?.choiceId==='road.02').length,1,'ambiguous original road choice');
 const variants=book.content.variants.scenes.road.filter(x=>x?.choice==='road.02');
 assert.equal(variants.length,1,'missing or ambiguous road label condition');assert.deepEqual(variants[0],EXPECTED_VARIANT,'road source label condition changed');
 return road;
}
function projectRoadVariantLabels(source){
 const row=roadRow(source);
 assert(Array.isArray(row?.editor?.options),'missing original road label source');
 const matched=row.editor.options.filter(x=>typeof x==='object'&&x!==null&&x.choiceId===ID);
 assert.equal(matched.length,1,'missing/duplicate exact road variant3');
 const label=matched[0];
 assert.deepEqual(Object.keys(label).sort(),['choiceId','text'],'unexpected road label fields');
 assert(typeof label.text==='string'&&label.text.length>0,'invalid road variant label');
 return {schemaVersion:1,labels:{[ID]:label.text}};
}
function verifyPlayerRoadVariants(source,player){
 const expected=projectRoadVariantLabels(source);
 const row=roadRow(player),p=player.presentation,stamp=p?.playerProjection;
 assert(!Object.hasOwn(row,'editor'),'raw author road editor leaked');
 assert(stamp?.schemaVersion===1&&stamp.classification==='internal-candidate-only'&&stamp.formalReleaseApproved===false&&stamp.externalShareAllowed===false&&stamp.nativeExportApproved===false,'invalid internal candidate projection stamp');
 assert.deepEqual(p.playerRoadVariants,expected,'projected road label scope/value mismatch');
 assert.equal(stamp.playerRoadVariantsSha256,sha(JSON.stringify(expected)),'road label table digest mismatch');
 assert.deepEqual(stamp.roadVariantChoiceIds,[ID],'road label ID scope mismatch');
 assert.equal(stamp.projectionRevision,'road-variant3-v1','unexpected projection revision');
 return expected;
}
module.exports={ID,projectRoadVariantLabels,verifyPlayerRoadVariants};
