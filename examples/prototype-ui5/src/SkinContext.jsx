// 风格档 Context——App 顶层注入当前 SKINS 档位，页面（含 LIBS 静态创建的组件）渲染时读取
import { createContext, useContext } from 'react'

export const SkinContext = createContext(null)
export const useSkin = () => useContext(SkinContext)
