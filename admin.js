module.exports = {};
app.initializers.add('smartteachcn/member-fields', () => {
  const {extend} = flarum.reg.get('core','common/extend');
  const zh = document.documentElement.lang.startsWith('zh');
  const section = app.registry.for('smartteachcn-member-fields');
  for (const [permission, category, label, en] of [
    ['clarkwinkelmann-status.see','view','查看用户状态','View status'],
    ['clarkwinkelmann-status.set','start','更改本人状态','Change own status'],
    ['clarkwinkelmann-status.mod','moderate','管理用户状态','Manage statuses'],
    ['serakoi-flarumstaffbadge.canEditStaffBadge','moderate','编辑员工标识','Edit staff badge'],
    ['serakoi-flarumstaffbadge.canEditTagList','moderate','编辑个人标签','Edit personal labels'],
  ]) section.registerPermission({permission, label: zh ? label : en, icon: 'fas fa-user', allowGuest: category === 'view'}, category);
  for (const [setting, label, en, type = 'boolean'] of [
    ['clarkwinkelmann-status.enableText','允许文字状态','Allow status text'],
    ['clarkwinkelmann-status.onlyCountries','仅允许国旗','Flags only'],
    ['foskym-nickname-group-formatter.showInUserPost','帖子昵称样式','Style names in posts'],
    ['foskym-nickname-group-formatter.showInUserCard','个人主页昵称样式','Style names in profiles'],
    ['foskym-nickname-group-formatter.showInUserCardPopover','悬浮卡昵称样式','Style names in hover cards'],
    ['serakoi-flarumstaffbadge.staffBadge','员工标识文字','Staff badge label','text'],
    ['serakoi-flarumstaffbadge.staffBadgeTextColor','标识文字颜色','Badge color','text'],
    ['serakoi-flarumstaffbadge.staffBadgeTextBg','标识背景颜色','Badge background','text'],
  ]) section.registerSetting({setting, label:zh ? label : en, type});
  extend('flarum/admin/components/EditGroupModal', 'fields', function (items) {
    items.add('displayStyle', m('div.Form-group', m('label', zh ? '昵称模板' : 'Name template',
      m('textarea.FormControl', { placeholder: '<strong style="color:{groupcolor}">{username}</strong>',
        value: this.displayStyle ?? this.group.attribute('displayStyle') ?? '', oninput: e => this.displayStyle = e.target.value }))), 1);
  });
  extend('flarum/admin/components/EditGroupModal', 'submitData', function (data) {
    if (this.displayStyle !== undefined) data.displayStyle = this.displayStyle || null;
  });
});
