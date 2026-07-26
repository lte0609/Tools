/*
  토스 스타일 날짜 입력: 숫자 8자리 타이핑하면 자동으로 YYYY.MM.DD 포맷 + 달력 아이콘으로 네이티브 피커도 가능.
  마크업 패턴:
  <div class="date-input-group">
    <input type="text" id="hireDate_text" class="date-text" inputmode="numeric" placeholder="YYYY.MM.DD" autocomplete="off">
    <input type="date" id="hireDate" class="date-hidden-native" tabindex="-1">
    <button type="button" class="date-icon-btn">📅</button>
  </div>
  기존 계산 로직은 그대로 document.getElementById('hireDate').value 로 ISO 값을 읽으면 됨 (native input id 유지).
  기본값을 오늘 등으로 세팅하고 싶으면 DateInputUtil.setValue(id, dateObj) 사용.
*/
(function () {
  function pad(n) { return String(n).padStart(2, '0'); }

  function isValidDate(y, m, d) {
    if (!y || !m || !d) return false;
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d && y >= 1900 && y <= 2100;
  }

  function formatDigits(digits) {
    let out = digits.slice(0, 4);
    if (digits.length > 4) out += '.' + digits.slice(4, 6);
    if (digits.length > 6) out += '.' + digits.slice(6, 8);
    return out;
  }

  function nativeToDisplay(nativeVal) {
    if (!nativeVal) return '';
    const [y, m, d] = nativeVal.split('-');
    return `${y}.${m}.${d}`;
  }

  function setupGroup(group) {
    const textInput = group.querySelector('.date-text');
    const nativeInput = group.querySelector('.date-hidden-native');
    const iconBtn = group.querySelector('.date-icon-btn');
    if (!textInput || !nativeInput) return;

    if (nativeInput.value) textInput.value = nativeToDisplay(nativeInput.value);

    textInput.addEventListener('input', () => {
      const digits = textInput.value.replace(/\D/g, '').slice(0, 8);
      textInput.value = formatDigits(digits);
      textInput.classList.remove('invalid');

      if (digits.length === 8) {
        const y = parseInt(digits.slice(0, 4), 10);
        const m = parseInt(digits.slice(4, 6), 10);
        const d = parseInt(digits.slice(6, 8), 10);
        if (isValidDate(y, m, d)) {
          nativeInput.value = `${y}-${pad(m)}-${pad(d)}`;
          nativeInput.dispatchEvent(new Event('change'));
        } else {
          textInput.classList.add('invalid');
          nativeInput.value = '';
        }
      } else {
        nativeInput.value = '';
      }
    });

    nativeInput.addEventListener('change', () => {
      if (nativeInput.value) {
        textInput.value = nativeToDisplay(nativeInput.value);
        textInput.classList.remove('invalid');
      }
    });

    if (iconBtn) {
      iconBtn.addEventListener('click', () => {
        if (typeof nativeInput.showPicker === 'function') {
          try { nativeInput.showPicker(); } catch (e) { nativeInput.focus(); }
        } else {
          nativeInput.focus();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.date-input-group').forEach(setupGroup);
  });

  window.DateInputUtil = {
    setValue(nativeId, dateObj) {
      const nativeInput = document.getElementById(nativeId);
      if (!nativeInput) return;
      const iso = `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
      nativeInput.value = iso;
      nativeInput.dispatchEvent(new Event('change'));
    }
  };
})();
