//GM自定义面板喵

//集类型
export type Setkind = 'normal' | 'points' | 'pool';
//字段
export type FieldType = 'number' | 'enum' | 'text';
//单个数值变量,仅有名和界，无值喵
export interface Variable
{
    id:string;
    name:string;
    initial?:number;
    min?:number;
    max?:number;
}

//单组变量
export interface VariableSet
{
    id:string;
    name:string;
    kind:Setkind;
    variables:Variable[];
}

//单个修正
export interface Effect
{
    variableId:string;
    delta:number;
}

export interface CostRule
{
    poolVariableId:string;//消耗规则
    up:number;//升级消耗点数(GM)
    refundable?:boolean;//是否降级返还
    down?:number;//降级返还点数(需要refundable = true)
}

//单个可选项
export interface Tag
{
    id:string;
    label:string;
    description?:string;
    effects?:Effect[];
    cost?:CostRule;
    excludes?:string[];//对立标签id
}

//单组可选项
export interface TagSet
{
    id:string;
    name:string;
    tags:Tag[];
}

//角色卡
export interface FieldDef
{
    id:string;
    label:string;
    type:FieldType;//类型：数值、选择、文本
    group:string;//分组：属性、技能、特质、身份、背景
    variableId?:string;//number时,绑定的变量
    tagSetId?:string;//enum时绑定的标签集
    multiple?:boolean;///可否多选
    cost?:CostRule;//是否启用点数消耗
}

//规则模板
export interface GameSystem
{
    id:string;
    name:string;
    version:number;
    variableSets:VariableSet[];
    tagSets:TagSet[];
    fields:FieldDef[];
}