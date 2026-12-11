// Chuyển mọi truy cập vào *.pages.dev và tên miền cũ sang tên miền chính, giữ nguyên đường dẫn và tham số.
// Đồng thời bắt trình duyệt kiểm tra lại file .js mỗi lần, tránh chạy script cũ sau khi sửa.
const MAIN_HOST = 'bandodongtien.wifinance.com.vn';
const OLD_HOST = 'bandotaichinh.wifinance.com.vn';
const PAGES_HOST = 'vanhanhdongtien.pages.dev';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Bản xem thử theo nhánh (<nhanh>.vanhanhdongtien.pages.dev) không chuyển hướng, để Sếp xem trước khi lên web thật.
  const isBranchPreview = url.hostname.endsWith('.' + PAGES_HOST);
  if (!isBranchPreview && (url.hostname.endsWith('.pages.dev') || url.hostname === OLD_HOST)) {
    url.protocol = 'https:';
    url.hostname = MAIN_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  let res = await context.next();
  if (isBranchPreview) {
    res = new Response(res.body, res);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  if (url.pathname.endsWith('.js')) {
    const out = new Response(res.body, res);
    out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return out;
  }
  return res;
}
