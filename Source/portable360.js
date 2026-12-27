// Shared by the command-line build and the editor. The project stays editable
// in its existing format, and the portable snapshot never mutates the draft.
function portable360(content,project,presentation){
 return {
  format:'venus-dream',schemaVersion:1,version:content.chapter.edition.version,
  content,project:structuredClone(project),presentation
 }
}

module.exports={portable360};
