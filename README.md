# LUMIQ Products

独立的三语产品目录，来自官网产品页版本 `91a6b21`。默认打开日文，包含 7 款产品和 4 款 Friends 配件。其他栏目通过链接返回官网。这里不包含官网后台、数据库或密钥，预览版禁用邮件报名和购物车提交。

## 运行

使用 Node.js 22 或 24，执行 `npm ci` 后运行 `npm run dev`。生产构建使用 `npm run build`，验证后执行 `npm start`。Vercel 使用 Next.js 项目预设，根目录为仓库根目录。

- 日本語 `/ja/products`
- 繁體中文 `/zh-hant/products`
- English `/en/products`

## 维护

页面内容位于 `components/product-catalog/copy`，默认素材映射在 `components/product-catalog/media.json`。在 `public/product-assets` 放入同编号的文件后重新构建即可覆盖默认素材，如 `PRD-01.webp`。同编号只保留一种格式。Band 和 Toy 的轮播可分别用 `BND-V01.mp4` 和 `TOY-V01.mp4` 替换。library 下名称以 concept- 开头的图片是 AI 示意图。
