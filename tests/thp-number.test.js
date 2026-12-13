import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTotalHeroPower,formatTotalHeroPower} from '../public/thp-number.js';
import {thpCopy} from '../public/thp-field.js';
test('full THP amounts accept comma, period and space grouping without scaling',()=>{
 for(const input of ['179254151','179,254,151','179.254.151','179 254 151','179\u00a0254\u00a0151','179\u202f254\u202f151',"179'254'151",'179’254’151',' 179254151 ','179,254,151.00','179.254.151,00'])assert.equal(parseTotalHeroPower(input),179254151,input);
 assert.equal(parseTotalHeroPower('179'),179);
 assert.equal(parseTotalHeroPower('179.254'),179254);
 assert.equal(parseTotalHeroPower('1,000,000'),1000000);
});
test('Arabic, Persian and full-width numbers remain full power points',()=>{
 for(const input of ['١٧٩٬٢٥٤٬١٥١','۱۷۹٬۲۵۴٬۱۵۱','１７９，２５４，１５１','١٧٩٢٥٤١٥١'])assert.equal(parseTotalHeroPower(input),179254151,input);
});
test('invalid, fractional and abbreviated values cannot become corrupted THP',()=>{
 for(const input of ['', ' ', '0','-179254151','+179254151','179.254151','179,254151','179M','179.254151 M','179,25,4151','179.254,151','179,254,151.5','1e8','Infinity','NaN','0x123','1/2','1_000','1\n000','9999999999999','1000000000000','1'.repeat(65)])assert.equal(parseTotalHeroPower(input),null,input);
 assert.equal(parseTotalHeroPower('999999999999'),999999999999);
});
test('saved full values round trip in every supported language without multiplying twice',()=>{
 for(const locale of ['en','ar','fr','de','es','pt','ko','id','vi','zh-CN','zh-TW'])for(const value of [1,179,179254,1000000,179254151,999999999999])assert.equal(parseTotalHeroPower(formatTotalHeroPower(value,locale)),value,locale+':'+value);
 const previousInput=179.254151,stored=Math.round(previousInput*1e6);
 assert.equal(stored,179254151);
 assert.equal(parseTotalHeroPower(formatTotalHeroPower(stored,'vi')),stored);
});
test('THP guidance covers all nine supported languages',()=>{
 assert.deepEqual(Object.keys(thpCopy).sort(),['ar','de','en','es','fr','id','ko','pt','vi','zh-CN','zh-TW']);
 for(const [lang,copy] of Object.entries(thpCopy)){for(const key of ['label','help','preview','invalid','ranking'])assert.ok(copy[key]?.trim(),lang+':'+key);assert.equal((copy.preview.match(/\{value\}/g)||[]).length,1);}
});
