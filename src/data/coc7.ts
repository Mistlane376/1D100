import type { GameSystem } from "../types/system";

export const COC7: GameSystem = 
{
    id: 'coc7',
    name: 'Call of Cthulhu 7th Edition',
    version: 1,
    fields: [
        {id: 'str',label:'力量',type:'number',min:0,max:99,defaultValue:50},
        {id: 'con',label:'体质',type:'number',min:0,max:99,defaultValue:50},
        {id: 'siz',label:'体型',type:'number',min:0,max:99,defaultValue:50},
        {id: 'dex',label:'敏捷',type:'number',min:0,max:99,defaultValue:50},
        {id: 'app',label:'外貌',type:'number',min:0,max:99,defaultValue:50},
        {id: 'int',label:'智力',type:'number',min:0,max:99,defaultValue:50},
        {id: 'pow',label:'意志',type:'number',min:0,max:99,defaultValue:50},
        {id: 'edu',label:'教育',type:'number',min:0,max:99,defaultValue:50},
        {id: 'luck',label:'幸运',type:'number',min:0,max:99,defaultValue:50},
        {id:'occupation',label:'职业',type:'text',defaultValue:''},
        {id:'age',label:'年龄',type:'number',min:15,max:90,defaultValue:20},
        {id:'background',label:'背景故事',type:'text',defaultValue:''},
        {id:'sex',label:'性别',type:'enum',options:['男','女'],defaultValue:'男'},
    ],
    derived: [
        {id:'hp',label:'生命值',expr:'(con + siz) / 10',round:'floor'},
        {id:'mp',label:'魔力值',expr:'pow / 5',round:'floor'},
        {id:'san',label:'理智值',expr:'pow',round:'floor'},
        {id:'db',label:'伤害加值',expr:'str + siz'}
    ],
}