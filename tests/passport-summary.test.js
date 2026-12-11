import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarSource,avatarInitials} from '../public/passport-summary.js';
test('roster photos allow only the established game CDN and raster data',()=>{
 assert.equal(avatarSource('https://lastwar-cdn.akamaized.net/avatar/player.jpg'),'https://lastwar-cdn.akamaized.net/avatar/player.jpg');
 assert.equal(avatarSource('data:image/png;base64,aGVsbG8='),'data:image/png;base64,aGVsbG8=');
 for(const value of [null,{},'', 'http://lastwar-cdn.akamaized.net/p.jpg','https://lastwar-cdn.akamaized.net.evil.test/p.jpg','https://user:pass@lastwar-cdn.akamaized.net/p.jpg','javascript:alert(1)','data:image/svg+xml;base64,aGVsbG8=','https://example.com/p.jpg'])assert.equal(avatarSource(value),'');
});
test('missing photos use readable initials across member languages',()=>{
 assert.equal(avatarInitials('  Aurora  Sky '),'AS');assert.equal(avatarInitials('RaidARQN'),'R');assert.equal(avatarInitials('김 민수'),'김민');assert.equal(avatarInitials('أحمد علي'),'أع');assert.equal(avatarInitials(''),'?');assert.equal(avatarInitials('👩🏽‍🚀 Nova'),'👩🏽‍🚀N');
});
