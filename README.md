<p align="center">
  <a href="https://seeuui.cn/" target="_blank" rel="noopener noreferrer">
    <img width="180" src="https://raw.githubusercontent.com/GmhLovEDM/bolgImage/main/seeui.png" alt="SeeYouUI logo">
  </a>
</p>
<br/>
<p align="center">
  <a href="https://www.npmjs.com/package/see-u-ui"><img src="https://img.shields.io/npm/v/see-u-ui.svg" alt="npm package"></a>
  <!-- <a href="https://nodejs.org/en/about/previous-releases"><img src="https://img.shields.io/node/v/vite.svg" alt="node compatibility"></a> -->
  <a href="https://github.com/seeyouui/see-u-ui"><img src="https://img.shields.io/badge/github-seeui-s" alt="build status"></a>
    <br />
  <a href="https://twitter.com/GmhLovEDM"><img src="https://img.shields.io/badge/Twitter-GmhLovEDM-blue" alt="discord chat"></a>
</p>

# SeeYouUI NPM

> 这是 SeeYouUI 的 npm 包，SeeYouUI 源码请查看 [SeeYouUI](https://github.com/seeyouui/see-u-ui)

## [官方文档：(https://www.seeuui.cn/)](https://seeuui.cn/)

## 使用组件库

应用中运行 `npm install see-u-ui`，按 [配置文档](https://seeuui.cn/config.html) 注册组件。已发布的包自带源码和声明文件，使用时无需 Git。

- uni-app 项目从 `see-u-ui` 导入。默认入口 `src/index.ts` 保留条件编译指令，由项目按 H5、小程序或 App 目标编译。在 `App.vue` 的全局 `<style lang="scss">` 中引入一次 `@import "see-u-ui/src/theme.scss";`。
- `dist/index.js`（ESM）和 `dist/index.umd.cjs`（UMD）仅供 H5 使用。预构建文件依赖 Vue 3 和 uni-app H5 运行环境，部分组件需要全局 `uni` API。通过脚本标签加载 UMD 时请先提供全局 `Vue`，组件库会挂载到 `SeeYouUI`。使用预构建文件时引入一次 `see-u-ui/dist/index.css` 即可，其中已包含全局主题。

### Vite 自动导入

本仓库构建的开发包为 `see-u-ui/resolver` 提供 ESM、CommonJS 和类型声明。可在 Vite H5 项目的现有插件列表中添加 `Components({ resolvers: [SeeYouUIResolver()] })`。保留项目原有的 Vue 和 uni-app 条件编译插件。

```ts
import Components from "unplugin-vue-components/vite";
import { SeeYouUIResolver } from "see-u-ui/resolver";
```

解析器使用每个 Vue 文件的默认导出。模板标签 `<see-backtop />` 对应的具名导出是 `SeeBackTop`。已发布的 `see-u-ui@1.3.3` 未包含解析器，使用该版本时请继续使用 easycom 或手动导入。

## 从源码构建

使用 Git、Node.js 22.12 或更高版本和 pnpm 12.31.0。首次构建需要访问 GitHub，GitHub 的 ZIP 不包含子模块内容。

```sh
git clone --recurse-submodules https://github.com/seeyouui/see-u-ui-npm.git
cd see-u-ui-npm
pnpm install --frozen-lockfile
pnpm build
pnpm pack
```

- `upstream/` 固定 [主库](https://github.com/seeyouui/see-u-ui) 的提交。安装或运行 `pnpm run prepare` 时从其中的 `uni_modules/see-u-ui` 生成兼容原路径的 `src/`。拉取新提交后请重新准备或构建。
- `pnpm build` 检查类型并生成 `dist/`，校验 H5 条件编译、命名导出、声明文件和全局主题。`pnpm pack` 打包前会重新构建。发布内容不依赖子模块。
- 请在主库提交组件变更。若 `src/` 存在本地修改，生成器会停止以免覆盖。请先备份并移走该目录。开发包的版本后缀用于区别本地构建和 npm 已发布版本。

`pnpm run check:dist` 分别使用 TypeScript 6.0.3、7.1.2 和旧版 CLI 的 5.4.5 检查生成的声明，均启用 `strict` 并设置 `skipLibCheck: false`。Vue 源码检查和声明生成仍需要 TypeScript 6 的 JavaScript 编译器接口，另两个版本只用于验证消费端兼容性。用例从包入口导入上传组件，校验 `preview` 插槽、`getFileList()` 和可选的 H5 原始文件类型。

uni-app 使用 Vue 3 正式版构建号，`@dcloudio/types` 跟随其指定版本。Vite 8 的 `sass-embedded` 对等依赖要求 1.x。更新 Vue 或 Vite 时，请同步核对 `pnpm-workspace.yaml` 中的 H5 依赖和 `pnpm peers check` 结果。

此命令还会核对组件源码和声明路径、ESM 与 UMD 的导出、解析器路径和全局主题，并在 H5 包中检查内置语言的键、模板插值、回退语言和不同实例的自定义翻译。页面演示文案由 CLI 按路由加载。

### 从旧版升级

拉取前请备份原 `src/`、`dist/` 的本地改动。若拉取后 `src/` 仍有未跟踪文件，请把残留目录移到仓库外。更新固定版本前也要备份 `upstream/` 中的本地改动和忽略文件，随后运行 `pnpm run prepare`。

## 特性

- 🧩 200+ 个组件（主库），希望让你少写点代码。
- 🔍 支持 TypeScript，提供完整的类型定义文件。
- 🔧 全链路开发和设计工具体系。
- 🔨 深入每个细节的主题定制能力。
- 🔑 完善的文档和示例，帮助您快速上手。

## 关于 PR

我们 **真诚、迫切、由衷地欢迎** 你提交任何形式的 [Pull Request](https://github.com/seeyouui/see-u-ui/pulls) 来一起完善 SeeYouUI 组件库。

无论是修个 typo、补一句注释、提个小优化，还是提交一个超棒的新功能——**都对我们来说无比重要**。
你的每一次贡献，真的都会让这个项目变得更好。

更多说明请参阅我们的 [贡献指南](https://www.seeuui.cn/contributing.html) 🙏❤️

## 社区

- QQ 一群：[792613113](https://qun.qq.com/universal-share/share?ac=1&authKey=P2tlNsOAS4mvQS0Q8V%2BdjBtgYusIkYXU7c63TgJab8l8%2BxZvwwga1kbJozS2gQC6&busi_data=eyJncm91cENvZGUiOiI3OTI2MTMxMTMiLCJ0b2tlbiI6IjVPK3pHUStkZVBNck5QMVFYRnRSZmlMeUlsZkVuVnZZemkxS25sOWFBT2pmeXFERFBQazUvTVZPRU5hbU0xT1YiLCJ1aW4iOiIxMjY1OTAzMTU5In0%3D&data=BIQGz4XNkPWHqdHMLLCiD-S9ZXFGmy1bACPq32ZzaJ8tWNRRXn5Mmw5ki6rR1ID-R7Azxu4wNHLl6eaLdeS7_w&svctype=4&tempid=h5_group_info)
- 钉钉一群：[160655009037](https://qr.dingtalk.com/action/joingroup?code=v1,k1,nVryX8WJ3cP/UkIbFU2KwhIdefjMJ5j1SEi6Y5bAC6k=&_dt_no_comment=1&origin=11)
- Discord 大群：[点击进入](https://discord.gg/c3KdbBZS)

## 许可

SeeYouUI 组件库 基于 [MIT 协议](https://opensource.org/license/MIT) 开源协议，意味着您无需支付任何费用，也无需授权，即可将 SeeYouUI 应用到您的产品中。

注意：这并不意味着您可以将 SeeYouUI 应用到非法的领域，比如涉及赌博，暴力等方面。如因此产生纠纷或法律问题，SeeYouUI 相关方不承担任何责任。
