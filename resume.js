(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const fields = [...document.querySelectorAll('[data-resume]')];
  const storageKey = 'internzhida.resume.v1';
  const example = {
    name: '林知远',
    englishName: 'Evan Lin',
    contact: 'lin.zhiyuan@example.com',
    school: '上海财经大学',
    major: '金融学本科',
    schoolCity: '上海',
    educationStart: '2024.09',
    graduation: '2028.06',
    gpa: '3.76 / 4.00，专业前 15%',
    courses: '公司金融、投资学、财务报表分析、计量经济学、金融市场学',
    internships: `明疏证券（虚构）｜研究所 · 行业研究实习生｜上海｜2026.07–2026.08
- 跟踪家电行业月度数据，整理 12 家样本公司的年报与经营公告，统一收入、毛利率和渠道口径，搭建可更新的 Excel 对比表。
- 用公开资料梳理三家公司的产品结构与境外收入，记录数据出处和口径差异，整理成两页内部讨论材料。
- 每周更新行业事件表，按政策、经营和市场三类归档，标出待核实数据供组内复核。

澄枝咨询（虚构）｜消费组 · 项目助理｜上海｜2026.01–2026.02
- 协助访谈提纲设计和匿名纪要整理，对比五个品牌的产品、定价和渠道。
- 把市场规模估算拆成用户数、购买频次和客单价三个变量，输出基准与保守测算。`,
    awards: `校园行业研究案例赛（虚构）｜三等奖 · 四人组成员｜上海｜2026.05
- 负责拆解零售企业同店增长，复核团队汇报中的指标分母、时间区间及资料出处。
- 制作同行对标图表和三页答辩材料，列出成本上升及开店速度变化的两种情景。`,
    research: `上市零售企业营运效率比较｜课程研究 · 小组组长｜上海｜2026.03–2026.06
- 采集 10 家上市企业三年公开报表，对存货及应收账款周转天数进行同口径比较。
- 使用 Python 清洗缺失数据并复算结果，在报告中注明行业差异、样本限制与后续验证方向。

校园咖啡价格与消费频次调查｜数据分析负责人｜上海｜2025.10–2025.12
- 清洗匿名问卷，按采购频次与价格区间分组，对比样本结构并记录筛选规则。
- 汇总图表和访谈摘要，向课程小组说明观察结果、样本局限及下一轮调查计划。`,
    campus: `校内金融读书会（虚构）｜活动组成员｜上海｜2025.09–2026.06
- 协助组织四次年报共读，编制会前阅读提示、资料清单和讨论纪要。
- 维护活动报名及反馈表，根据到场人数和反馈调整下期主题与分组。`,
    skills: '数据工具：Excel（透视表、查找匹配）、SQL（聚合与连接）、Python（Pandas）\n语言：英语，可阅读英文年报与行业研报\n兴趣：长跑、城市摄影'
  };

  const empty = Object.fromEntries(fields.map(field => [field.dataset.resume, '']));
  const personal = {...empty};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const key of Object.keys(personal)) {
      if (typeof saved?.[key] === 'string') personal[key] = saved[key];
    }
  } catch {}
  let demo = null;
  let personalPhoto = '';
  let demoPhoto = '';
  let photoRequest = 0;

  const activeData = () => demo || personal;
  const activePhoto = () => demo ? demoPhoto : personalPhoto;

  function savePersonal() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(personal));
    } catch {
      if (!demo) byId('resume-mode-text').textContent = '当前浏览器无法保存草稿，填写内容暂留在页面。';
    }
  }

  function syncFields() {
    for (const field of fields) field.value = activeData()[field.dataset.resume] || '';
  }

  for (const field of fields) {
    field.addEventListener('input', () => {
      activeData()[field.dataset.resume] = field.value;
      if (!demo) savePersonal();
    });
  }

  function showStep(step, focusId) {
    for (const [index, name] of ['input', 'template', 'result'].entries()) {
      byId('resume-' + name + '-step').hidden = index + 1 !== step;
    }
    for (const marker of document.querySelectorAll('[data-resume-step]')) {
      const active = Number(marker.dataset.resumeStep) === step;
      marker.classList.toggle('active', active);
      if (active) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    }
    if (focusId) {
      const target = byId(focusId);
      target.focus({preventScroll: true});
      byId('resume-area').scrollIntoView({block: 'start'});
    }
  }

  function refreshPhotoControls() {
    byId('resume-photo').value = '';
    byId('resume-photo-remove').hidden = !activePhoto();
    byId('resume-photo-status').textContent = activePhoto() ? '已添加照片' : '';
  }

  function changeMode(useDemo) {
    photoRequest++;
    demo = useDemo ? {...example} : null;
    demoPhoto = '';
    byId('resume-mode-text').textContent = demo
      ? '虚构案例 · 林知远的金融求职简历'
      : '我的草稿 · 保存在当前浏览器';
    byId('resume-demo-open').hidden = !!demo;
    byId('resume-demo-exit').hidden = !demo;
    syncFields();
    refreshPhotoControls();
    showStep(1, demo ? 'resume-demo-exit' : 'resume-demo-open');
  }

  byId('resume-demo-open').onclick = () => changeMode(true);
  byId('resume-demo-exit').onclick = () => changeMode(false);

  byId('resume-photo').addEventListener('change', async event => {
    const file = event.target.files[0];
    const request = ++photoRequest;
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      refreshPhotoControls();
      byId('resume-photo-status').textContent = '请选择 8 MB 以内的 JPG、PNG 或 WebP 照片。';
      return;
    }
    try {
      const photo = await createImageBitmap(file);
      try {
        if (request !== photoRequest) return;
        const scale = Math.min(1, 560 / Math.max(photo.width, photo.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(photo.width * scale));
        canvas.height = Math.max(1, Math.round(photo.height * scale));
        const context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(photo, 0, 0, canvas.width, canvas.height);
        if (demo) demoPhoto = canvas.toDataURL('image/jpeg', 0.9);
        else personalPhoto = canvas.toDataURL('image/jpeg', 0.9);
        refreshPhotoControls();
      } finally {
        photo.close();
      }
    } catch {
      if (request !== photoRequest) return;
      refreshPhotoControls();
      byId('resume-photo-status').textContent = '这张照片无法读取，请换一张。';
    }
  });

  byId('resume-photo-remove').onclick = () => {
    photoRequest++;
    if (demo) demoPhoto = '';
    else personalPhoto = '';
    refreshPhotoControls();
  };

  const esc = value => value.replace(/[&<>"']/g, mark =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[mark]);
  const paragraphs = value => value.trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
  const lines = value => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const stripBullet = value => value.replace(/^[-*•·●▪]\s+|^[•●▪]/, '').trim();
  const subsection = (title, html) => html
    ? `<section class="resume-block"><h2>${title}</h2>${html}</section>`
    : '';
  const list = items => items.length ? `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : '';

  function entryHeader(title, role, city, dates) {
    return `<div class="resume-entry-head"><div><strong>${esc(title)}</strong>${role ? `<div class="resume-role">${esc(role)}</div>` : ''}</div>
      <div class="resume-entry-meta">${city ? `<div>${esc(city)}</div>` : ''}${dates ? `<div class="resume-dates">${esc(dates)}</div>` : ''}</div></div>`;
  }

  function renderEntries(value) {
    return paragraphs(value).map(paragraph => {
      const [first, ...details] = lines(paragraph);
      const parts = first.split(/[｜|]/).map(text => text.trim());
      if (parts.length >= 3 && parts.length <= 4 && parts[0]) {
        const [title, role, city, dates = ''] = parts;
        return `<div class="resume-entry">${entryHeader(title, role, city, dates)}${list(details.map(stripBullet).filter(Boolean))}</div>`;
      }
      // Older drafts accept free-form text, with the original lines preserved.
      return `<div class="resume-entry resume-plain">${lines(paragraph).map(line => `<p>${esc(line)}</p>`).join('')}</div>`;
    }).join('');
  }

  function renderResume() {
    const data = Object.fromEntries(Object.entries(activeData()).map(([key, value]) => [key, value.trim()]));
    const photo = activePhoto();
    const name = data.englishName ? `${data.name} (${data.englishName})` : data.name;
    const header = `<header class="resume-document-head">
      <h1>${esc(name)}</h1>${data.contact ? `<p class="resume-contact-line">${esc(data.contact)}</p>` : ''}
      ${demo ? '<p class="resume-example-mark">虚构示例</p>' : ''}
      ${photo ? `<img class="resume-portrait" src="${photo}" alt="简历证件照">`
          : demo ? '<span class="resume-portrait resume-portrait-placeholder" aria-hidden="true">示例照片位</span>' : ''}
    </header>`;
    const dates = [data.educationStart, data.graduation].filter(Boolean).join('–');
    const education = `<div class="resume-entry">${entryHeader(data.school, data.major, data.schoolCity, dates)}
      ${data.gpa ? `<p><strong>GPA / 排名：</strong>${esc(data.gpa)}</p>` : ''}
      ${data.courses ? `<p><strong>主修课程：</strong>${esc(data.courses)}</p>` : ''}</div>`;
    return header +
      subsection('教育背景', education) +
      subsection('实习/工作经历', renderEntries(data.internships)) +
      subsection('比赛与科研经历', renderEntries(data.awards) + renderEntries(data.research)) +
      subsection('课外活动', renderEntries(data.campus)) +
      subsection('技能与兴趣爱好', list(lines(data.skills).map(stripBullet).filter(Boolean)));
  }

  byId('to-template').onclick = () => {
    const missing = fields.find(field => field.required && !field.value.trim());
    if (missing) {
      missing.setCustomValidity('请填写' + (missing.dataset.resume === 'name' ? '姓名' : '院校') + '。');
      missing.reportValidity();
      missing.setCustomValidity('');
      return;
    }
    byId('resume-template-preview').innerHTML = renderResume();
    showStep(2, 'generate-resume');
  };
  byId('generate-resume').onclick = () => {
    const template = document.querySelector('[name="resume-template"]:checked');
    if (template?.value !== 'sufe-finance') return;
    byId('resume-content').innerHTML = renderResume();
    showStep(3, 'print-resume');
  };
  byId('back-resume').onclick = byId('edit-resume').onclick = () => showStep(1, 'to-template');
  byId('print-resume').onclick = () => window.print();

  window.InternResume = {
    fillFromProfile(profile) {
      if (profile.is_demo) return;
      const basics = {school: profile.institution, major: profile.major, graduation: profile.graduation_date};
      let changed = false;
      for (const [key, value] of Object.entries(basics)) {
        if (personal[key] || typeof value !== 'string' || !value.trim()) continue;
        personal[key] = value;
        changed = true;
      }
      if (changed) {
        if (!demo) syncFields();
        savePersonal();
      }
    }
  };
  syncFields();
})();
