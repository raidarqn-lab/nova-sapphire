// Native number arrows step from min. Keep any sub-0.01M points in that
// base so precise saved or typed powers stay valid and survive up/down.
export function alignSquadPower(input){
 const points=Math.round(Number(input.value)*1e6);
 const remainder=points>0?points%10000:0;
 input.min=String((remainder||10000)/1e6);
}

export function configureSquadPower(input){
 input.inputMode='decimal';
 input.step='0.01';
 alignSquadPower(input);
 input.addEventListener('input',()=>alignSquadPower(input));
}
