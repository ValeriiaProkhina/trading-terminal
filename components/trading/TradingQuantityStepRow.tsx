import React from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  sanitizeQuantityInput,
  normalizeQuantityTyping,
  clampQuantityOnBlur,
  applyQuantityStepChange,
  quantityStep,
  decimalPlacesFromMinQuantity,
  QUANTITY_INPUT_DECIMAL_REGEX,
} from '../../utils/trading/quantityInput';

export interface TradingQuantityStepRowProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  minQuantity: number;
  /** Upper bound (position size for sell, buy cap for purchase). */
  maxQuantity: number;
  minusButtonClassName?: string;
  plusButtonClassName?: string;
  inputClassName?: string;
}

export const TradingQuantityStepRow: React.FC<TradingQuantityStepRowProps> = ({
  id,
  value,
  onChange,
  minQuantity,
  maxQuantity,
  minusButtonClassName = 'tt-order-panel-step-btn',
  plusButtonClassName = 'tt-order-panel-step-btn',
  inputClassName = 'tt-order-panel-qty-input',
}) => {
  const minQty = quantityStep(minQuantity);
  const decimals = decimalPlacesFromMinQuantity(minQty);

  return (
    <div className="tt-order-panel-row-flex">
      <button
        type="button"
        onClick={() => onChange(applyQuantityStepChange(value, -1, minQty, maxQuantity))}
        className={minusButtonClassName}
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" />
      </button>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          const raw = sanitizeQuantityInput(normalizeQuantityTyping(e.target.value));
          if (QUANTITY_INPUT_DECIMAL_REGEX.test(raw)) {
            onChange(raw);
          }
        }}
        onBlur={() => {
          onChange(clampQuantityOnBlur(value, minQty, maxQuantity, decimals));
        }}
        onWheel={(e) => e.currentTarget.blur()}
        className={inputClassName}
      />
      <button
        type="button"
        onClick={() => onChange(applyQuantityStepChange(value, 1, minQty, maxQuantity))}
        className={plusButtonClassName}
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};
