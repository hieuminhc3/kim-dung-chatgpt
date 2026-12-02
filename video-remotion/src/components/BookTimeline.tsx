import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { ParchmentScroll, parchmentAxisY, parchmentFont, parchmentInk } from './ParchmentScroll';
import { PortraitMedallion } from './PortraitMedallion';
import { detailFont } from './typography';

export const WORKS = [
  { title: 'Việt Nữ Kiếm', year: '494–473 TCN', portrait: 'a-thanh' },
  { title: 'Thiên Long Bát Bộ', year: '1090', portrait: 'kieu-phong' },
  { title: 'Anh Hùng Xạ Điêu', year: '1220', portrait: 'quach-tinh-tre' },
  { title: 'Thần Điêu Hiệp Lữ', year: '1259', portrait: 'duong-qua' },
  { title: 'Ỷ Thiên Đồ Long Ký', year: '1368', portrait: 'truong-vo-ky' },
  { title: 'Tiếu Ngạo Giang Hồ', year: 'TK 15–16', portrait: 'lenh-ho-xung' },
  { title: 'Hiệp Khách Hành', year: 'Minh–Thanh', portrait: 'thach-pha-thien' },
  { title: 'Liên Thành Quyết', year: 'Minh–Thanh', portrait: 'dich-van' },
  { title: 'Bạch Mã Khiếu Tây Phong', year: 'Minh–Thanh', portrait: 'ly-van-tu' },
  { title: 'Bích Huyết Kiếm', year: '1644', portrait: 'vien-thua-chi' },
  { title: 'Uyên Ương Đao', year: 'Đầu Thanh' },
  { title: 'Lộc Đỉnh Ký', year: '1669–1689', portrait: 'vi-tieu-bao' },
  { title: 'Thư Kiếm Ân Cừu Lục', year: '1758', portrait: 'tran-gia-lac' },
  { title: 'Phi Hồ Ngoại Truyện', year: '1770', portrait: 'ho-phi' },
  { title: 'Tuyết Sơn Phi Hồ', year: '1780', portrait: 'mieu-nhan-phuong' },
];

const easeOut = Easing.out(Easing.cubic);

const ramp = (frame: number, at: number[], values: number[], easing = Easing.linear) =>
  interpolate(frame, at, values, { easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const BookTimeline: React.FC<{
  startFrame: number;
  pageStarts: readonly [number, number, number, number, number];
}> = ({ startFrame, pageStarts }) => {
  const frame = useCurrentFrame();
  const age = frame - startFrame;
  const pageIndex = Math.max(0, pageStarts.findIndex((mark, index) => age >= mark && age < (pageStarts[index + 1] ?? Infinity)));
  const pageAge = age - pageStarts[pageIndex];
  const overview = pageIndex === 0;
  const showWorks = pageIndex >= 1 && pageIndex <= 3;
  const showWorksList = !overview && !showWorks;
  const reveal = ramp(age, [0, 24], [0, 1], easeOut);
  const pageOpacity = overview ? 1 : ramp(pageAge, [0, 9], [0, 1], easeOut);
  const dot: React.CSSProperties = {
    position: 'absolute', left: '50%', width: 11, height: 11,
    transform: 'translate(-50%,-50%) rotate(45deg)',
    border: '2px solid #f2e5c8', background: '#95614c',
  };

  return (
    <ParchmentScroll
      slug={showWorksList ? 'cuon-giay-danh-sach-15-tac-pham' : undefined}
      overscan={!showWorksList}
    >
      <div style={{
        position: 'absolute', inset: '0 144px', color: parchmentInk, textAlign: 'center',
        fontFamily: parchmentFont, opacity: reveal * pageOpacity,
        clipPath: `inset(290px ${(1 - reveal) * 50}% 291px ${(1 - reveal) * 50}%)`,
      }}>
        <header style={{ position: 'absolute', top: 317, left: 0, right: 0 }}>
          <div style={{ fontSize: overview ? 77 : 69, lineHeight: 1, fontWeight: 590 }}>
            {overview ? '2.200 năm vũ trụ Kim Dung' : '15 tác phẩm theo thời gian'}
          </div>
          <div style={{ font: `560 29px/1.2 ${detailFont}`, marginTop: 9, color: '#684436' }}>
            494 TCN – 1780 · Từ Xuân Thu đến Càn Long
          </div>
          <div style={{
            margin: '10px auto 0', width: 88, height: 2, background: '#a67555',
            transform: `scaleX(${overview ? reveal : pageOpacity})`,
          }} />
        </header>
        {overview ? (
          <div style={{ position: 'absolute', top: 540, left: 28, right: 28, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)' }}>
            {['Xuân Thu', 'Bắc Tống', 'Nam Tống', 'Nguyên', 'Minh', 'Thanh'].map((era, index) => (
              <div key={era} style={{
                position: 'relative', fontSize: 43, fontWeight: 590,
                opacity: ramp(age, [15 + 6 * index, 28 + 6 * index], [0, 1]),
              }}>
                {era}
                <div style={{ ...dot, top: parchmentAxisY - 540 }} />
              </div>
            ))}
          </div>
        ) : showWorks ? (
          <div style={{
            position: 'absolute', top: 443, left: 24, right: 24, display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 22,
          }}>
            {WORKS.slice((pageIndex - 1) * 5, pageIndex * 5).map((work, index) => {
              const visible = ramp(pageAge, [index * 4, index * 4 + 13], [0, 1], easeOut);
              return (
                <div key={work.title} style={{ position: 'relative', opacity: visible }}>
                  <div style={{ transform: `translateY(${11 * (1 - visible)}px)` }}>
                    {work.portrait
                      ? <PortraitMedallion slug={work.portrait} size={77} />
                      : <div style={{ height: 77, display: 'grid', placeItems: 'center' }}>
                        <div style={{ width: 53, height: 66, borderRadius: 4, background: '#8e5145', border: '4px double #ffe6b5' }} />
                      </div>}
                    <div style={{
                      margin: '5px auto 0', maxWidth: 275, minHeight: 73, alignContent: 'center',
                      fontSize: 41, lineHeight: 0.96, fontWeight: 585, textWrap: 'balance',
                    }}>{work.title}</div>
                  </div>
                  <div style={{ ...dot, top: parchmentAxisY - 443 }} />
                  <div style={{
                    position: 'absolute', top: 196, left: 0, right: 0, color: '#684436',
                    font: `600 29px/1.15 ${detailFont}`, fontVariantNumeric: 'tabular-nums',
                  }}>
                    {work.year}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            position: 'absolute', top: 455, left: 64, right: 64, display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 28, textAlign: 'left',
          }}>
            {[0, 5, 10].map((start) => (
              <div key={start}>
                {WORKS.slice(start, start + 5).map((item, index) => (
                  <div key={item.title} style={{
                    height: 55, display: 'flex', gap: 12, alignItems: 'center',
                    fontSize: 37, lineHeight: 1.05, fontWeight: 585,
                  }}>
                    <span style={{
                      color: '#774939', minWidth: 34, textAlign: 'right',
                      flexShrink: 0, font: `580 28px/1 ${detailFont}`, fontVariantNumeric: 'tabular-nums',
                    }}>
                      {start + index + 1}.
                    </span>
                    {item.title}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </ParchmentScroll>
  );
};
