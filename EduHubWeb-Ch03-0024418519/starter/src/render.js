// Các hàm TẠO phần tử DOM từ dữ liệu. Chỉ dùng textContent cho dữ liệu từ server:
// nếu ai đó đặt tên sự kiện là "<img src=x onerror=alert(1)>", textContent hiện
// nguyên chuỗi đó ra màn hình, còn innerHTML sẽ chạy mã độc (lỗi XSS).
// TODO(ch3-T3): khi viết card, import thêm:
import { getClubImage } from "./club-images.js";
import { formatDateTime, formatSeats, getSeatStatus } from "./utils/format.ts";

/** Tạo một phần tử: el('p', { className: 'tag', text: 'CLB Tin học' }) */
export function el(tag, { className, text, attrs = {} } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const [name, value] of Object.entries(attrs))
    node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/** Nhãn tình trạng chỗ, hoặc null nếu còn nhiều chỗ */
export function createSeatBadge(event) {
  // TODO(ch3-T3): theo getSeatStatus(event):
  //   'full'        → <span class="badge badge--full">Hết chỗ</span>
  //   'almost-full' → <span class="badge badge--hot">Sắp hết chỗ</span>
  //   'available'   → null
  const status = getSeatStatus(event);
  if (status === "full")
    return el("span", { className: "badge badge--full", text: "Hết chỗ" });
  if (status === "almost-full")
    return el("span", { className: "badge badge--hot", text: "Sắp hết chỗ" });
  return null;
}

/** Dòng "CLB Tin học [Sắp hết chỗ]" dùng chung cho card và trang chi tiết */
export function createEventMeta(event, clubName) {
  // TODO(ch3-T3): <p class="card__meta"><span class="tag">{clubName}</span> {badge nếu có}</p>

  //Đầu tiên tạo badge:
  const badge = createSeatBadge(event);
  //Tiếp theo tạo mảng chứa phần tử con:
  const children = [el("span", { className: "tag", text: clubName })];
  //Mảng children lúc này chứa nhãn tên CLB.
  //Nếu badge tồn tại, thêm badge vào mảng:
  // Giữ khoảng trắng giữa hai nhãn giống HTML ở Ch02
  //Dấu ' ' là khoảng trắng, giúp hai nhãn không dính vào nhau.
  if (badge) children.push(" ", badge);
  //Cuối cùng tạo thẻ p:
  return el("p", { className: "card__meta" }, children);
}

export function createTime(iso) {
  // TODO(ch3-T3): <time datetime="{iso}">{formatDateTime(iso)}</time>
  //return el("time", { text: iso, attrs: { datetime: iso } });
  return el("time", { text: formatDateTime(iso), attrs: { datetime: iso } });
}

/** Một card sự kiện — cùng cấu trúc HTML với card tĩnh ở Ch02 để dùng lại CSS */
export function createEventCard(event, clubName) {
  // TODO(ch3-T3): dựng card giống card tĩnh trong events.html của Ch02:

  //Tạo ảnh sự kiện
  const image = el("img", {
    className: "card__media",
    attrs: {
      src: getClubImage(event.clubId),
      alt: `Biểu tượng ${clubName}`,
      width: "640",
      height: "360",
      loading: "lazy",
    },
  });
  // Tạo tiêu đề và đường dẫn chi tiết
  // Tạo đường dẫn đến trang chi tiết.
  const detailUrl = `event-detail.html?${new URLSearchParams({ id: event.id })}`;
  // Tạo thẻ tiêu đề có liên kết.
  const title = el("h3", { className: "card__title" }, [
    el("a", { text: event.name, attrs: { href: detailUrl } }),
  ]);
  // Tạo thời gian và địa điểm
  const info = el("p", { className: "event-card__info" }, [
    createTime(event.startTime),
    ` · ${event.location}`,
  ]);
  // Tạo phần thân card
  const body = el("div", { className: "card__body" }, [
    createEventMeta(event, clubName),
    title,
    info,
    el("p", { className: "card__text", text: event.description }),
    el("p", { className: "event-card__seats", text: formatSeats(event) }),
  ]);
  // <article class="card event-card">
  //   <img class="card__media" src={getClubImage(event.clubId)} alt="Biểu tượng {clubName}" width="640" height="360" loading="lazy">
  //   <div class="card__body">
  //     {createEventMeta(event, clubName)}
  //     <h3 class="card__title"><a href="event-detail.html?id={event.id}">{event.name}</a></h3>
  //     <p class="event-card__info">{createTime(event.startTime)} · {event.location}</p>
  //     <p class="card__text">{event.description}</p>
  //     <p class="event-card__seats">{formatSeats(event)}</p>
  //   </div>
  // </article>
  // Chỉ dùng el()/textContent/setAttribute — KHÔNG dùng innerHTML với dữ liệu từ server.
  // return el("article", { className: "card event-card" }, [
  //   el("div", { className: "card__body", text: `TODO(ch3-T3): ${event.name}` }),
  // ]);
  return el("article", { className: "card event-card" }, [image, body]);
}

/**
 * Vẽ lại toàn bộ danh sách. replaceChildren() xoá card cũ và gắn card mới
 * trong một lần — trình duyệt chỉ vẽ lại một lần.
 */
export function renderEventList(container, events, clubNames) {
  // TODO(ch3-T3): map mỗi event thành createEventCard(event, tên CLB lấy từ clubNames (Map id → tên)),
  // rồi container.replaceChildren(...cards)
  const cards = events.map((event) =>
    createEventCard(event, clubNames.get(event.clubId) ?? "CLB"),
  );
  //container.textContent = `TODO(ch3-T3): vẽ ${events.length} sự kiện`;
  // Đưa các card vào trang
  container.replaceChildren(...cards);
}

/**
 * Hộp trạng thái loading / empty / error.
 * action (tuỳ chọn): { label, onClick } — vd. nút "Thử lại" khi lỗi.
 */
export function renderStatus(container, kind, message, action) {
  const children = [el("p", { text: message })];
  if (action) {
    const button = el("button", {
      className: "btn btn--ghost",
      text: action.label,
      attrs: { type: "button" },
    });
    button.addEventListener("click", action.onClick);
    children.push(button);
  }
  const box = el(
    "div",
    {
      className: `status status--${kind}`,
      attrs: { role: kind === "error" ? "alert" : "status" },
    },
    children,
  );
  container.replaceChildren(box);
}
