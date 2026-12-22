import {PLANTS} from '../src/model.js';
import {learningAction} from '../src/learning.js';

// The field's leaf drawer right before its tooth sort: six looks, then one comparison by a rule the student picked.
export const LEAVES_LOOKED={scans:{maple:['shape','edge'],pine:['shape','edge'],camellia:['shape','edge']},compare:{rule:'edge',pair:['maple','pine'],answer:'one'}};
export function lookAtLeaves(act){
 for(const id of ['maple','pine','camellia'])for(const kind of ['shape','edge'])act('field-scan',`${id}:${kind}`);
 act('field-compare-rule','edge');act('field-compare-leaf','maple');act('field-compare-leaf','pine');act('field-compare-answer','one');
}
export function sortLeaves(s,u,rule){
 if(rule==='narrow')learningAction(s,u,'leaf-rule',rule);
 for(const plant of PLANTS)learningAction(s,u,'leaf-sort',`${rule}:${plant.id}:${plant[rule]?'yes':'no'}`);
}
