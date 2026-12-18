import { test, expect } from "@playwright/test";

test("Neon project catalog, bilingual detail pages and image galleries", async ({page,request})=>{
  test.setTimeout(180000);
  await page.route("**/api/visit",route=>route.fulfill({status:200,body:"{}"}));
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  for(const lang of ["en","ar"]){
    await page.goto(`/${lang}/projects`);
    await expect(page.locator(".project-tile")).toHaveCount(8);
    const links=await page.locator(".project-tile").evaluateAll(nodes=>nodes.map(node=>node.getAttribute("href")!));
    for(const link of links){
      await page.goto(link);
      await expect(page.locator("h1")).not.toBeEmpty();
      await expect(page.locator(".project-story>section")).toHaveCount(4);
      const expected=link.endsWith("catalog-platform")?6:link.endsWith("chatbot-web-dashboard")?5:link.endsWith("1bio")?2:link.endsWith("online-store-demo")?3:link.endsWith("sales-management")?2:link.endsWith("whatsapp-automation")?6:link.endsWith("voice-call-center")?1:0;
      if(expected){
        const image=page.locator(".gallery-main>img");
        await image.evaluate((img:HTMLImageElement)=>img.decode());
        const src=await image.getAttribute("src");
        expect(src).toContain("api%2Fproject-images%2F");
        if(expected>1){
          await expect(page.locator(".gallery-thumbnails>button")).toHaveCount(expected);
          await page.locator(".gallery-thumbnails>button").nth(expected-1).click();
          await expect(page.locator(".gallery-caption>span")).toHaveText(`${expected} / ${expected}`);
          await image.evaluate((img:HTMLImageElement)=>img.decode());
        }
        await page.locator(".gallery-main").click();
        await expect(page.locator("dialog")).toBeVisible();
        await page.locator("dialog>img").evaluate((img:HTMLImageElement)=>img.decode());
        if(expected>1){
          await page.keyboard.press("ArrowRight");
          await expect(page.locator(".gallery-caption>span")).toHaveText(`1 / ${expected}`);
        }
        const endpoint=await page.locator("dialog>img").getAttribute("src");
        const response=await request.get(endpoint!);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toMatch(/^image\//);
        expect((await response.body()).byteLength).toBeGreaterThan(1000);
        expect((await request.get(endpoint!,{headers:{"if-none-match":response.headers().etag}})).status()).toBe(304);
        await page.keyboard.press("Escape");
      }else{
        await expect(page.locator(".project-progress-badge")).toBeVisible();
        await expect(page.locator(".project-coming-soon")).toBeVisible();
        await expect(page.locator(".project-gallery")).toHaveCount(0);
      }
      const slug=link.split("/").pop();
      if(["catalog-platform","1bio","online-store-demo","sales-management"].includes(slug!)) await expect(page.locator(".project-live-link")).toHaveAttribute("href",/^https:\/\//);
      await page.setViewportSize({width:390,height:844});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.setViewportSize({width:1440,height:1000});
    }
  }
  expect((await request.get("/api/project-images/invalid")).status()).toBe(404);
  expect((await request.get("/api/project-images/"+"0".repeat(64))).status()).toBe(404);
  expect((await request.get("/en/projects/not-a-project")).status()).toBe(404);
  await page.goto("/en/projects/1bio");
  await page.locator(".project-detail-aside a").click();
  await expect(page).toHaveURL(/\/en\/contact\?project=1bio$/);
  await expect(page.locator('input[name="subject"]')).toHaveValue("1bio — Digital Business Cards");
  expect(errors).toEqual([]);
});
