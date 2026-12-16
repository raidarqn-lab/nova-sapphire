import test from 'node:test';
import assert from 'node:assert/strict';
import {configureSquadPower,alignSquadPower} from '../public/squad-power-input.js';

test('squad arrows step by 0.01M and preserve the point remainder on entry and reload',()=>{
 let onInput;
 const input={value:'54.92',addEventListener(event,fn){assert.equal(event,'input');onInput=fn;}};
 configureSquadPower(input);
 assert.equal(input.inputMode,'decimal');
 assert.equal(input.step,'0.01');
 assert.equal(input.min,'0.01');
 for(const [value,base] of [['54.920001','0.000001'],['78.25','0.01'],['0.001','0.001'],['999999.999999','0.009999'],['','0.01'],['0','0.01']]){
  input.value=value;
  onInput();
  assert.equal(input.min,base);
  assert.equal(input.value,value);
  assert.equal(input.step,'0.01');
 }
 input.value='43.123456';
 alignSquadPower(input);
 assert.equal(input.min,'0.003456');
});
