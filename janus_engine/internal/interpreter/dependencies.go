package interpreter

// --- 由Janus插件自动管理的部分 ---
// 第三方库的符号包会被添加在这里
// 例如：
// _ "github.com/go-resty/resty/v2/yaegi_symbols"
// --- 结束自动管理部分 ---

// RegisterThirdPartySymbols 将所有授权的第三方库符号注入解释器
// 这个函数实现了Janus的"宿主授权依赖"机制
func RegisterThirdPartySymbols(i interface{}) {
	// --- 由Janus插件自动管理的部分 ---
	// 第三方库的符号注册会被添加在这里
	// 例如：
	// i.Use(resty.Symbols)
	// --- 结束自动管理部分 ---

	// TODO: 当Yaegi依赖可用时，这里会自动管理第三方库符号注册
}
