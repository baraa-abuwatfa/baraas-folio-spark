import {describe,it,expect} from 'vitest';
import {validateContent,blankContent,detectFileType,saveSchema} from '@/lib/cms-schema';
import {visibleLinks} from '@/lib/profile-links';
const bi={en:'Example',ar:'مثال'};
describe('CMS content rules',()=>{
 it('requires separate English and Arabic content',()=>{expect(()=>validateContent('service',{name:{en:'Service',ar:''},description:bi})).toThrow()});
 it('accepts both languages for a complete service',()=>{expect(validateContent('service',{name:bi,description:bi})).toEqual({name:bi,description:bi})});
 it('rejects javascript project links',()=>{expect(()=>validateContent('project',{...blankContent('project'),id:'test-project',title:bi,shortTitle:bi,description:bi,status:bi,github:'javascript:alert(1)'})).toThrow()});
 it('accepts project gallery screenshots and rejects invalid asset ids',()=>{const base={...blankContent('project'),id:'test-project',title:bi,shortTitle:bi,description:bi,status:bi};expect(validateContent('project',{...base,gallery:[{assetId:'123e4567-e89b-12d3-a456-426614174000',alt:bi}]})).toMatchObject({gallery:[{assetId:'123e4567-e89b-12d3-a456-426614174000'}]});expect(()=>validateContent('project',{...base,gallery:[{assetId:'not-a-uuid'}]})).toThrow()});
 it('rejects invalid email in profile links',()=>{expect(()=>validateContent('identity',{email:'',github:'',linkedin:'',links:[{id:'one',type:'email',label:bi,value:'not-an-email',published:true}]})).toThrow()});
 it('does not show an unpublished profile link',()=>{expect(visibleLinks({email:'',github:'',linkedin:'',links:[{id:'one',type:'github',label:bi,value:'https://github.com/example',published:false}]})).toEqual([])});
 it('new content starts unpublished in the editor request',()=>{const v=saveSchema.parse({kind:'service',slug:'example',published:false,category_id:null,sort_order:0,data:{name:bi,description:bi}});expect(v.published).toBe(false)});
 it('rejects executable files disguised as images',()=>{expect(detectFileType(new TextEncoder().encode('<svg onload="alert(1)">'))).toBeNull()});
 it('recognizes the PDF signature',()=>{expect(detectFileType(new TextEncoder().encode('%PDF-1.7'))).toBe('application/pdf')});
});
