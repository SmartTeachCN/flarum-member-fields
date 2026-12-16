module.exports = {};
app.initializers.add('smartteachcn/member-fields', () => {
  const { extend } = flarum.reg.get('core', 'common/extend');
  const zh = document.documentElement.lang.startsWith('zh');
  const emoji = 'clarkwinkelmannStatusEmoji', text = 'clarkwinkelmannStatusText';
  const color = value => /^#[a-f0-9]{3,8}$/i.test(value) ? value : undefined;
  function identity(user, flag) {
    if (!app.forum.attribute(flag)) return;
    const group = (user.groups() || []).find(g => g && !g.isHidden() && g.attribute('displayStyle'));
    if (!group) return;
    // Rebuild the permitted subset. Never inject stored markup or interpolate a name into HTML.
    const template = document.createElement('template');
    template.innerHTML = group.attribute('displayStyle');
    function render(node) {
      if (node.nodeType === 3) return node.data.replaceAll('{username}', () => user.displayName());
      if (!['SPAN','STRONG','B','I','EM','U','SMALL'].includes(node.nodeName)) return null;
      const style = {};
      for (const entry of (node.getAttribute('style') || '').split(';')) {
        const [key, value] = entry.split(':').map(v => v.trim());
        if (['color','background-color','font-weight','font-style','text-decoration'].includes(key)
            && /^(?:\{groupcolor\}|#[a-f0-9]{3,8}|bold|[1-9]00|italic|underline|[a-z]+)$/i.test(value || '')) {
          style[key] = value === '{groupcolor}' ? color(group.color()) : value;
        }
      }
      return m(node.nodeName.toLowerCase(), { style }, Array.from(node.childNodes, render));
    }
    if (template.content.textContent.includes('{username}') && !template.content.querySelector(':not(span,strong,b,i,em,u,small)')) {
      return m('span.username', Array.from(template.content.childNodes, render));
    }
  }
  function addStaffBadge(items, user) {
    if (!user || user.attribute('staffBadge') !== 'true' || !items.has('avatar')) return;
    const label = app.forum.attribute('staffBadgeTitle') || (zh ? '团队' : 'Staff');
    const badge = m('span.MemberFields-staffBadge', {
      style: {color: color(app.forum.attribute('staffBadgeColor')), backgroundColor: color(app.forum.attribute('staffBadgeBg'))},
    }, label);
    items.setContent('avatar', m('div.MemberFields-avatar', [items.get('avatar'), badge]));
  }
  function details(u, context) {
    const showStatus = context === 'card';
    return [showStatus && u.attribute(emoji), showStatus && u.attribute(text), ...(u.attribute('tagList') || '').split(',')]
      .filter(Boolean).map(value => m('span', {style: {marginInlineStart: '0.5em', overflowWrap: 'anywhere'}}, value));
  }
  extend('flarum/forum/components/SessionDropdown', 'getButtonContent', function (children) {
    const value = app.session.user?.attribute(emoji);
    if (value) children.push(m('span', {title: app.session.user.attribute(text)}, value));
  });
  extend('flarum/forum/components/CommentPost', 'sideItems', function (items) {
    addStaffBadge(items, this.attrs.post.user());
  });
  extend('flarum/forum/components/UserCard', 'profileItems', function (items) {
    addStaffBadge(items, this.attrs.user);
  });
  extend('flarum/forum/components/PostUser', 'linkChildren', function (items, user) {
    const styled = identity(user, 'showInUserPost');
    if (styled) items.setContent('username', styled);
    items.add('memberFields', details(user, 'post'));
  });
  extend('flarum/forum/components/UserCard', 'contentItems', function (items) {
    const user = this.attrs.user;
    const styled = identity(user, this.attrs.className?.includes('popover') ? 'showInUserCardPopover' : 'showInUserCard');
    if (styled) items.setContent('identity', m('h1.UserCard-identity', styled));
    items.add('memberFields', details(user, 'card'), 85);
    if (!user.attribute('clarkwinkelmannStatusCanEdit')) return;
    const save = () => {
      const values = {[emoji]: this.statusIcon || null};
      if (app.forum.attribute('statusTextEnabled')) values[text] = this.statusText || null;
      user.save(values).then(() => { this.editingStatus = false; m.redraw(); });
    };
    items.add('editStatus', this.editingStatus ? m('form', {onsubmit: e => { e.preventDefault(); save(); }}, [
      m('input.FormControl', {value: this.statusIcon, 'aria-label': zh ? '状态表情' : 'Status emoji', oninput: e => this.statusIcon = e.target.value}),
      app.forum.attribute('statusTextEnabled') && m('input.FormControl', {value: this.statusText, maxlength: 250, 'aria-label': zh ? '状态文字' : 'Status', oninput: e => this.statusText = e.target.value}),
      m('button.Button.Button--primary', zh ? '保存' : 'Save'), m('button.Button', {type:'button', onclick: () => this.editingStatus = false}, zh ? '取消' : 'Cancel'),
    ]) : m('button.Button.Button--link', {onclick: () => {
      this.statusIcon = user.attribute(emoji) || ''; this.statusText = user.attribute(text) || ''; this.editingStatus = true;
    }}, zh ? '编辑状态' : 'Edit status'), 75);
  });
  extend('flarum/common/components/EditUserModal', 'fields', function (items) {
    for (const [key, label] of [['staffBadge', zh ? '员工标识' : 'Staff badge'], ['tagList', zh ? '个人标签' : 'Labels']]) {
      if (!this.attrs.user.attribute('canEdit' + key[0].toUpperCase() + key.slice(1))) continue;
      const attrs = {className: 'FormControl', value: this[key] ?? this.attrs.user.attribute(key) ?? '', oninput: e => this[key] = e.target.value};
      items.add(key, m('label.Form-group', label, key === 'tagList' ? m('input', {...attrs, maxlength: 150}) : m('select', attrs,
        ['', 'true', 'false'].map((v,i) => m('option', {value:v}, (zh ? ['未设置','显示','隐藏'] : ['Unset','Show','Hide'])[i])))));
    }
  });
  extend('flarum/common/components/EditUserModal', 'data', function (data) {
    for (const key of ['staffBadge','tagList']) if (this[key] !== undefined) data[key] = this[key] || null;
  });
});
