import { useEffect,useState } from "react";
import { createSystem } from "./lib/system";
import { loadTemplates,saveTemplates,type TemplateStore } from "./lib/storage";
import type { GameSystem } from "./types/system";

type Tab = 'sheet' | 'gm';

export default function App()
{
    //初始化
    const[store,setStore] = useState<TemplateStore>(() =>
    {
        const saved = loadTemplates();
        if(saved && saved.templates.length > 0)return saved;
        const first = createSystem();
        return {templates:[first],activeId:first.id};
    });

    const [tab,setTab] = useState<Tab>('sheet');

    //保存
    useEffect(() =>
    {
        saveTemplates(store);
    },[store]);

    const active:GameSystem =
        store.templates.find(t => t.id === store.activeId) ?? store.templates[0];

    function newTemplate()
    {
        const created = createSystem();
        setStore({templates:[...store.templates,created],activeId:created.id});
        setTab('gm');
    }

    function removeactive()
    {
        const rest = store.templates.filter(t => t.id !== active.id);
        if(rest.length === 0)
        {
            const created = createSystem();
            setStore({templates:[created],activeId:created.id});
            return;
        }
        setStore({templates:rest,activeId:rest[0].id});
    }

    function switchTemplate(id:string)
    {
        setStore({...store,activeId:id});
    }

    return(
        <>
            <header>
                <strong>1D100</strong>

                <select value = {active.id} onChange ={(e) => switchTemplate(e.target.value)}>
                    {store.templates.map(t => (
                        <option key={t.id} value={t.id}>
                            {t.name}
                        </option>
                    ))}
                </select>
                <button onClick={newTemplate}>新建模板</button>
                <button onClick={removeactive}>删除模板</button>

                <button onClick={() => setTab('sheet')}>玩家车卡</button>
                <button onClick={() => setTab('gm')}>规则编辑</button>
            </header>

            <main>
                    {tab === 'gm'?(
                        <section>
                            <h2>GM设置</h2>
                            <p>下一步实现编辑功能</p>
                        </section>
                    ):(
                        <section>
                            <h2>玩家车卡</h2>
                            <p>下一步实现车卡功能</p>
                        </section>
                    )}

                    <hr />
                    <p>
                        当前模板:<b>{active.name}</b>，集{active.variableSets.length}个,
                        标签集{active.tagSets.length}个,字段{active.fields.length}个
                    </p>
            </main>
        </>
    );
}