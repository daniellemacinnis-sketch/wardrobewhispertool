import { expect, test } from 'bun:test';
import { A5, STYLES, RETAILERS, findGaps, socialUrl, shoppingPieces } from '../src/lib/wardrobe/tools';
import type { WardrobeItem } from '../src/lib/wardrobe/types';
import { publicPiece } from '../src/lib/wardrobe/public-piece';

test('the style picker includes exactly the ten requested styles',()=>{
 expect(STYLES.map(s=>s.name)).toEqual(['Casual','Boho','Smart','Minimalist','Romantic','Casual-chic','Glamoratti','Tailored','Colour-block','Classic']);
});
test('print cards use A5 dimensions of 148 by 210 mm',()=>{
 expect(A5).toEqual({width:148,height:210});
});
test('Australian shopping links include Australian retailers, not US stores',()=>{
 expect(RETAILERS.Australia.map(r=>r.name)).toEqual(['THE ICONIC','Country Road','UNIQLO Australia']);
 expect(RETAILERS.Australia.some(r=>r.name==='Nordstrom')).toBe(false);
});
test('a white shirt gap disappears when a white top is owned',()=>{
 const item:WardrobeItem={id:'white',name:'White shirt',category:'top',color:'white',colorHex:'#ffffff',pattern:'solid',season:'all',warmth:'light',formality:'casual',createdAt:0};
 expect(findGaps([])).toContain('White shirt');
 expect(findGaps([item])).not.toContain('White shirt');
});
test('social boards reject lookalike and unsafe links',()=>{
 expect(socialUrl('https://www.pinterest.com/pin/123/','pinterest')).toBe('https://www.pinterest.com/pin/123/');
 expect(()=>socialUrl('https://pinterest.com.evil.test/pin/123','pinterest')).toThrow();
 expect(()=>socialUrl('javascript:alert(1)','instagram')).toThrow();
 expect(()=>socialUrl('https://www.pinterest.com/','instagram')).toThrow();
});
test('public sharing omits originals, private notes, favourite status and storage paths',()=>{
 const item:WardrobeItem={id:'private',name:'Shirt',category:'top',color:'white',colorHex:'#ffffff',pattern:'solid',season:'all',warmth:'light',formality:'casual',createdAt:100,notes:'Private fit notes',favorite:true,imageUrl:'https://private.test/signed',originalImageUrl:'https://private.test/original',imageStoragePath:'owner/enhanced',originalStoragePath:'owner/original'};
 const projected=publicPiece(item);
 expect(projected.name).toBe('Shirt');
 expect(projected).not.toHaveProperty('notes');
 expect(projected).not.toHaveProperty('favorite');
 expect(projected).not.toHaveProperty('imageUrl');
 expect(projected).not.toHaveProperty('originalImageUrl');
 expect(projected).not.toHaveProperty('imageStoragePath');
 expect(projected).not.toHaveProperty('originalStoragePath');
});
 test('wishlist pieces become searchable gaps without adding owned wishlist entries',()=>{
 const wishes=[{id:'tunic',name:'Printed tunic',style:'Boho',owned:false},{id:'scarf',name:'Soft scarf',style:'Boho',owned:true}];
 expect(shoppingPieces(['Printed tunic'],['Everyday shoes'],wishes,[], '')).toEqual(['Printed tunic','Everyday shoes']);
 });
 test('explicit wishlist search restores a dismissed piece for that search',()=>{
 expect(shoppingPieces([],[],[],['Printed tunic'],'Printed tunic')).toEqual(['Printed tunic']);
 expect(shoppingPieces(['Printed tunic'],[],[],['Printed tunic'],'')).toEqual([]);
 });
