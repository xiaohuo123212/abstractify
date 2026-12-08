# 部署到 GitHub Pages

> 目标：把 Markdown 书稿和 `web/program-view.html` 放到 GitHub Pages。
> 当前目录已经 `git init` 并提交到 `main`；`gh` 命令没安装。剩下的是：建空仓库、加 remote、push、开 Pages。

## 1. 建一个空仓库

在 GitHub 网页上：

- New repository
- 名字：`abstractify`（也可以换）
- 可见性：**Public**（GitHub Pages 对 public 仓库免费；private 取决于账号计划）
- 不要勾 “Add a README / .gitignore / license”，保持空仓库

建完后拿到地址：

```text
https://github.com/<user>/abstractify.git
```

## 2. 本地加 remote 并推送

当前仓库已有 root commit（`Initial abstractify draft`），分支是 `main`。只需：

```sh
git remote add origin https://github.com/<user>/abstractify.git
git push -u origin main
```

如果已经加过 remote，用：

```sh
git remote set-url origin https://github.com/<user>/abstractify.git
git push -u origin main
```

第一次 push 需要认证。GitHub 不再接受账号密码：

- 用 Git Credential Manager 弹出的浏览器登录；或
- 建一个 Personal Access Token（classic，勾 `repo`），push 时用户名填 GitHub 用户名，密码填 token。

`archive/` 已在 `.gitignore` 里，不会上传（本地历史仍保留）。如果想把归档也放上去，去掉 `.gitignore` 里的 `archive/` 再 `git add archive`。

## 3. 打开 GitHub Pages

仓库页面：

```text
Settings → Pages → Build and deployment
```

- Source：`Deploy from a branch`
- Branch：`main`
- Folder：`/ (root)`
- Save

等 1–2 分钟，访问：

```text
https://<user>.github.io/abstractify/
```

首页是 `index.md`；GitHub Pages 会用 Jekyll 渲染 Markdown。

## 4. 配置说明

根目录的 `_config.yml` 负责：

- `baseurl: "/abstractify"`：项目页路径；如果仓库名不叫 `abstractify`，改成 `/<repo>`；如果是 `<user>.github.io` 仓库，改成空字符串；
- `theme: minima`：默认主题；
- `jekyll-optional-front-matter`：让没有 front matter 的 `.md` 也能被渲染；
- `jekyll-relative-links`：把 `.md` 链接改写成 `.html`；
- `jekyll-default-layout` / `jekyll-titles-from-headings`：默认布局/标题；
- `exclude: [archive]`：不发布归档。

如果页面 404 或 Markdown 链接失效：

1. 看 Settings → Pages 的构建状态；
2. 看 Actions 里 `pages build and deployment` 是否失败；
3. 确认 `_config.yml` 的 plugins 没被改坏；
4. 确认链接是相对路径（`ch01-binary.md`，不是 `C:\...`）。

## 5. 程序面板

`web/program-view.html` 是静态页面，数据在 `web/program-view-data.js`，不需要服务端。

- 直接打开：双击 `web/program-view.html`；
- Pages 上：`https://<user>.github.io/abstractify/web/program-view.html`；
- stage 文件改动后，运行 `node web/build-data.js` 重新生成数据，再提交。

## 6. 之后更新

```sh
git add .
git commit -m "update ..."
git push
```

GitHub Pages 会自动重新构建。

## 7. 可选

- 自定义域名：Settings → Pages → Custom domain；仓库根加 `CNAME`。
- 私有仓库 + Pages：先确认账号计划支持。
- 想换成 VitePress/Docusaurus：把 Markdown 作为内容源，另建构建流程；当前 Jekyll 方案的好处是不需要 Node 构建。
