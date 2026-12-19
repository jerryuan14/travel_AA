# 旅行AA

手机优先的旅行规划与 AA 记账 PWA，支持均摊、自定义。算账核心使用 C++ 编译为 WebAssembly，前端使用原生 HTML/CSS/JS，数据保存在浏览器 localStorage。支持单旅行备份文件、图片和文字导出、同旅行更新导入、本地自动备份和未保存草稿恢复。

## 构建

在 PowerShell 中运行：

```powershell
.\build.ps1
```

首次构建会使用 `$env:TEMP\emscripten_cache` 作为 Emscripten 缓存目录。构建完成后会生成 `web/core.js` 和 `web/core.wasm`。

## 本地运行

```powershell
.\serve.ps1
```

浏览器打开 `http://127.0.0.1:8123/`。手机与电脑处于同一 Wi-Fi 时，可访问 `http://<电脑局域网 IP>:8123/`。

## 测试

C++ 单元测试：

```powershell
& F:\mingw64\bin\g++.exe -std=c++17 -O2 -static -static-libgcc -static-libstdc++ core/settlement.cpp tests/test_settlement.cpp -I core -o tests/test_settlement.exe
& .\tests\test_settlement.exe
```
