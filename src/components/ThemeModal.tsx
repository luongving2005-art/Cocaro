import React from 'react';
import { Palette, Check, Sparkles, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { THEMES, ThemeId } from '../types/theme';

export const ThemeModal: React.FC = () => {
  const { themeId, setTheme, isThemeModalOpen, setIsThemeModalOpen } = useTheme();

  if (!isThemeModalOpen) return null;

  const themeList = Object.values(THEMES);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-pink-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Tùy Chỉnh Giao Diện (Theme Customizer)
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-950 text-indigo-400 rounded-full border border-indigo-800">
                  4 Màu Chủ Đạo
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Thay đổi bảng màu chủ đạo, quân cờ Neon và hiệu ứng phát sáng cho bàn cờ Caro
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            title="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Themes Grid */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {themeList.map((t) => {
              const isActive = t.id === themeId;
              return (
                <div
                  key={t.id}
                  onClick={() => setTheme(t.id as ThemeId)}
                  className={`group relative flex flex-col justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                    isActive
                      ? `border-slate-400/80 bg-slate-950 shadow-xl ring-2 ${t.classes.ringColor}`
                      : 'border-slate-800/80 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-950'
                  }`}
                  style={{
                    boxShadow: isActive ? `0 0 25px ${t.bgGlow}` : undefined,
                  }}
                >
                  {/* Active Indicator Pin */}
                  {isActive && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-white bg-slate-900 border border-slate-700 shadow-md">
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Đang chọn</span>
                    </div>
                  )}

                  <div>
                    {/* Header preview gradient bar */}
                    <div
                      className={`h-2.5 w-full rounded-full bg-gradient-to-r ${t.gradient} mb-3.5 shadow-sm`}
                    />

                    {/* Title & subtitle */}
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: t.primaryColor }}
                      />
                      <h3 className="font-bold text-sm text-slate-100 group-hover:text-white">
                        {t.name}
                      </h3>
                    </div>

                    <p className="text-[11px] font-medium text-slate-400 mt-1 mb-2">
                      {t.subtitle}
                    </p>

                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      {t.description}
                    </p>
                  </div>

                  {/* Visual preview of stones */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] uppercase font-mono text-slate-500">
                        Quân Cờ:
                      </span>
                      {/* Neon X Preview */}
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900 rounded-lg border border-slate-800">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M6 6L18 18M18 6L6 18"
                            stroke={t.xColor}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="text-[10px] font-bold font-mono" style={{ color: t.xColor }}>
                          X
                        </span>
                      </div>

                      {/* Neon O Preview */}
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900 rounded-lg border border-slate-800">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle
                            cx="12"
                            cy="12"
                            r="7.5"
                            stroke={t.oColor}
                            strokeWidth="4.5"
                          />
                        </svg>
                        <span className="text-[10px] font-bold font-mono" style={{ color: t.oColor }}>
                          O
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTheme(t.id as ThemeId);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-slate-800 text-slate-200 border border-slate-700'
                          : 'text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60'
                      }`}
                    >
                      {isActive ? 'Kích Hoạt' : 'Chọn'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Tip info */}
          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800/80 flex items-center gap-3 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Giao diện đã chọn sẽ được tự động lưu vào bộ nhớ trình duyệt và áp dụng đồng bộ cho toàn bộ bàn cờ, biểu tượng, nút bấm và bảng thống kê.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-800 bg-slate-950/70">
          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

