import React from 'react';
import { X, CheckCircle2, Zap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <img
              src="/caro-logo.png"
              alt="Trò Chơi Caro"
              className="h-8 w-auto object-contain rounded-lg select-none shadow-sm"
            />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Thuật Toán Minimax & Cắt Tỉa Alpha-Beta
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm text-slate-600 dark:text-slate-300">
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" style={{ color: theme.primaryColor }} />
              <span>1. Trò chơi Cờ Caro (Gomoku) là gì?</span>
            </h3>
            <p>
              Cờ Caro là trò chơi chiến thuật trên bàn cờ lưới (ví dụ 10x10, 12x12 hoặc 15x15). Hai người chơi lần lượt đánh quân cờ của mình (X hoặc O). Người đầu tiên tạo được chuỗi liên tiếp gồm 5 quân cờ theo hàng ngang, hàng dọc hoặc đường chéo sẽ giành chiến thắng.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" style={{ color: theme.primaryColor }} />
              <span>2. Thuật toán cây quyết định Minimax</span>
            </h3>
            <p>
              Minimax là thuật toán quay lui được sử dụng trong lý thuyết trò chơi để tìm nước đi tối ưu:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li><strong>Người chơi tối đa (Maximizer - AI):</strong> Tìm cách tối đa hóa điểm số lợi thế của mình.</li>
              <li><strong>Người chơi tối thiểu (Minimizer - Đối thủ):</strong> Tìm cách giảm thiểu điểm số của AI (phòng thủ tốt nhất).</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>3. Tối ưu hóa cắt tỉa Alpha-Beta (Alpha-Beta Pruning)</span>
            </h3>
            <p>
              Vì bàn cờ Caro có rất nhiều hướng đi (hệ số rẽ nhánh lớn), việc duyệt toàn bộ cây là không khả thi. <strong>Cắt tỉa Alpha-Beta</strong> giúp loại bỏ các nhánh không cần thiết:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li><strong>Alpha (α):</strong> Điểm số tốt nhất mà bên tối đa có thể đảm bảo.</li>
              <li><strong>Beta (β):</strong> Điểm số tốt nhất mà bên tối thiểu có thể đảm bảo.</li>
            </ul>
            <p>
              Khi một nhánh dẫn đến kết quả tệ hơn nhánh đã xét, thuật toán sẽ bỏ qua nhánh đó, tăng tốc độ tính toán lên tới 90% mà vẫn giữ nguyên độ chính xác tối ưu.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" style={{ color: theme.primaryColor }} />
              <span>4. Hàm đánh giá heuristic & Bộ lọc nước đi</span>
            </h3>
            <p>
              Tại độ sâu tìm kiếm tối đa, bàn cờ được chấm điểm dựa trên các mẫu thế cờ:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li><strong>Thế cờ mở 4, mở 3:</strong> Ưu tiên tấn công và phòng thủ cực cao.</li>
              <li><strong>Các thế bị chặn:</strong> Điểm số thấp hơn tùy theo số đầu bị chặn.</li>
              <li><strong>Lọc lân cận:</strong> Chỉ xét các ô trống gần các quân cờ đã đánh để đảm bảo thời gian suy nghĩ chuẩn xác theo từng cấp độ.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white rounded-xl shadow-md transition-all active:scale-95"
            style={{
              backgroundColor: theme.primaryColor,
              boxShadow: `0 4px 14px ${theme.bgGlow}`,
            }}
          >
            Đã Hiểu, Bắt Đầu Chơi!
          </button>
        </div>
      </div>
    </div>
  );
};
