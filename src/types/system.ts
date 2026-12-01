export type FieldType = 'number' | 'text' | 'bool' | 'enum' | 'list';

export interface FieldDef
{
    id: string;
    label: string;
    type: FieldType;
    defaultValue?: string | number | boolean;
    min?: number;
    max?: number;
    options?: string[];
    visible?: boolean;
}

export interface DerivedDef
{
    id:string;
    label:string;
    expr:string;
    round?:'floor'|'round'|'ceil';
}

export interface GameSystem
{
    id:string;
    name:string;
    version:number;
    fields:FieldDef[];
    derived:DerivedDef[];
}