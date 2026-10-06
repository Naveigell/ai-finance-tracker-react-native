const MONEY_PATTERN =
  /(?<![\w.,])(?:Rp\.?\s*\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|Rp\.?\s*\d+(?:[.,]\d+)?|\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*(?:ribu|rb|juta|jt|miliar|milyar|m|k|K)?(?![\w.,])/gi;

export interface MoneyResult {
  text: string;
  value: number;
  start: number;
  end: number;
}

export class TextParser {
  /**
   * Parse a single money value.
   *
   * Examples:
   *
   * 15
   * 15.000
   * 15,000
   * 15k
   * 15 ribu
   * 2 juta
   * Rp15.000
   * Rp 15.000
   * 1,5 juta
   * 1.234,5 juta
   */
  parseMoney(value: string): number | null {
    let s = value
      .toLowerCase()
      .trim();

    /**
     * Remove Rp / Rp.
     */
    s = s.replace(
      /rp\.?/g,
      '',
    ).trim();

    /**
     * Match:
     *
     * number + optional unit
     */
    const match = s.match(
      /^([\d.,]+)\s*(ribu|rb|juta|jt|miliar|milyar|m|k)?$/i,
    );

    if (!match) {
      return null;
    }

    let number = match[1];
    const unit = match[2];

    let multiplier = 1;

    if (unit) {
      const normalizedUnit =
        unit.toLowerCase();

      if (
        normalizedUnit === 'k' ||
        normalizedUnit === 'rb' ||
        normalizedUnit === 'ribu'
      ) {
        multiplier = 1_000;
      } else if (
        normalizedUnit === 'jt' ||
        normalizedUnit === 'juta'
      ) {
        multiplier = 1_000_000;
      } else if (
        normalizedUnit === 'm' ||
        normalizedUnit === 'miliar' ||
        normalizedUnit === 'milyar'
      ) {
        multiplier = 1_000_000_000;
      }
    }

    /**
     * ==========================================
     * Number with multiplier
     * ==========================================
     *
     * Examples:
     *
     * 1.5 juta
     * 1,5 juta
     * 1.234,5 juta
     * 1,234.5 juta
     */
    if (multiplier > 1) {
      if (
        number.includes(',') &&
        number.includes('.')
      ) {
        /**
         * 1.234,5
         * → 1234.5
         */
        if (
          number.lastIndexOf(',') >
          number.lastIndexOf('.')
        ) {
          number =
            number.replace(/\./g, '');

          number =
            number.replace(',', '.');
        }

        /**
         * 1,234.5
         * → 1234.5
         */
        else {
          number =
            number.replace(/,/g, '');
        }
      } else if (
        number.includes(',')
      ) {
        /**
         * 1,5
         * → 1.5
         */
        const parts =
          number.split(',');

        if (
          parts.length === 2 &&
          parts[1].length <= 2
        ) {
          number =
            number.replace(
              ',',
              '.',
            );
        }

        /**
         * 1,500
         * → 1500
         */
        else {
          number =
            number.replace(/,/g, '');
        }
      } else if (
        number.includes('.')
      ) {
        const parts =
          number.split('.');

        /**
         * 1.5
         * → 1.5
         */
        if (
          parts.length === 2 &&
          parts[1].length <= 2
        ) {
          // Keep decimal point.
        }

        /**
         * 1.500
         * → 1500
         */
        else {
          number =
            number.replace(/\./g, '');
        }
      }

      const numeric =
        Number(number);

      if (
        !Number.isFinite(numeric)
      ) {
        return null;
      }

      return Math.round(
        numeric * multiplier,
      );
    }

    /**
     * ==========================================
     * Number WITHOUT multiplier
     * ==========================================
     */

    if (
      number.includes(',') &&
      number.includes('.')
    ) {
      /**
       * 1.234,56
       * → 1234.56
       */
      if (
        number.lastIndexOf(',') >
        number.lastIndexOf('.')
      ) {
        number =
          number.replace(/\./g, '');

        number =
          number.replace(',', '.');
      }

      /**
       * 1,234.56
       * → 1234.56
       */
      else {
        number =
          number.replace(/,/g, '');
      }
    } else if (
      number.includes('.')
    ) {
      const parts =
        number.split('.');

      /**
       * Follow the Python implementation:
       *
       * 1.50 → 150
       * 15.000 → 15000
       */
      if (
        parts.length === 2 &&
        parts[1].length === 2
      ) {
        number =
          number.replace(/\./g, '');
      } else {
        number =
          number.replace(/\./g, '');
      }
    } else if (
      number.includes(',')
    ) {
      number =
        number.replace(/,/g, '');
    }

    const numeric =
      Number(number);

    if (
      !Number.isFinite(numeric)
    ) {
      return null;
    }

    return Math.trunc(numeric);
  }

  /**
   * Extract all money values from text.
   *
   * Example:
   *
   * "beli ayam 15k dan kopi 20rb"
   *
   * returns:
   *
   * [
   *   {
   *     text: "15k",
   *     value: 15000,
   *     start: ...,
   *     end: ...
   *   },
   *   {
   *     text: "20rb",
   *     value: 20000,
   *     start: ...,
   *     end: ...
   *   }
   * ]
   */
  extractMoney(
    text: string,
  ): MoneyResult[] {
    const results: MoneyResult[] = [];

    /**
     * Reset lastIndex because the regex
     * uses the global flag.
     */
    MONEY_PATTERN.lastIndex = 0;

    let match: RegExpExecArray | null;

    while (
      (match =
        MONEY_PATTERN.exec(text)) !== null
    ) {
      const raw =
        match[0].trim();

      const value =
        this.parseMoney(raw);

      if (value === null) {
        continue;
      }

      /**
       * match.index points to the beginning
       * of the complete regex match.
       *
       * Because raw is trimmed, calculate
       * the actual position of the trimmed
       * value.
       */
      const leadingWhitespace =
        match[0].length -
        match[0].trimStart().length;

      const start =
        match.index +
        leadingWhitespace;

      const end =
        start +
        raw.length;

      results.push({
        text: raw,
        value,
        start,
        end,
      });
    }

    return results;
  }
}

export const textParser = new TextParser();