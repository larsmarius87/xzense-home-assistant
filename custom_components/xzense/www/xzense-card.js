/* Xzense panel card 0.6.3. No external libraries or Home Assistant plugins. */
const XZ_FIELDS = [
  {key:'device_state_localized',name:'Driftsstatus',domain:'sensor',tab:'main'},
  {key:'chimney_temperature',name:'Pipetemperatur',domain:'sensor',tab:'main'},
  {key:'fan_speed',name:'Faktisk viftehastighet',domain:'sensor',tab:'main'},
  {key:'inside_temperature',name:'Innetemperatur',domain:'sensor',tab:'main'},
  {key:'outside_temperature',name:'Utetemperatur',domain:'sensor',tab:'main'},
  {key:'pressure',name:'Lufttrykk',domain:'sensor',tab:'main'},
  {key:'fire_duration',name:'Fyringsvarighet',domain:'sensor',tab:'main'},
  {key:'battery',name:'Batteri kontrollpanel',domain:'sensor',tab:'main'},
  {key:'signal_strength',name:'Radiolink – signalstyrke (0–3)',domain:'sensor',tab:'main'},
  {key:'start_fire',name:'Start fyring',domain:'button',tab:'main'},
  {key:'refuel',name:'Legg inn ved',domain:'button',tab:'main'},
  {key:'stop_fire',name:'Avslutt fyring',domain:'button',tab:'main'},
  {key:'boost',name:'Boost',domain:'switch',tab:'main'},
  {key:'ventilation',name:'Ventilasjon',domain:'switch',tab:'main'},
  {key:'user_fan_speed',name:'Viftehastighet',domain:'number',tab:'operating'},
  {key:'boost_fan_speed',name:'Boost-hastighet',domain:'number',tab:'operating'},
  {key:'auto_start_temperature',name:'Starttemperatur',domain:'number',tab:'operating'},
  {key:'auto_stop_temperature',name:'Stopptemperatur',domain:'number',tab:'operating'},
  {key:'boost_time',name:'Boost-tid',domain:'number',tab:'operating'},
  {key:'afterrun_time',name:'Ettergangstid',domain:'number',tab:'operating'},
  {key:'refire_time',name:'Gjenfyrings-tid',domain:'number',tab:'operating'},
  {key:'burnout_time',name:'Utbrenningstid',domain:'number',tab:'operating'},
  {key:'alarm_setpoint',name:'Alarmtemperatur',domain:'number',tab:'operating'},
  {key:'boost_stop_temperature',name:'Boost-stopptemperatur',domain:'number',tab:'operating'},
  {key:'wanted_draft',name:'Pipetrekk',domain:'number',tab:'configuration'},
  {key:'minimum_fan_voltage',name:'Minimum viftespenning',domain:'number',tab:'operating'},
  {key:'system_control',name:'Systemstyring',domain:'select',tab:'configuration'},
  {key:'temperature_sensor',name:'Temperaturføler',domain:'switch',tab:'configuration'},
  {key:'rs009_41_motor',name:'Viftetype RS009-41',domain:'switch',tab:'configuration'},
  {key:'brightness_raw',name:'Lysstyrke',domain:'number',tab:'display'},
  {key:'contrast_raw',name:'Kontrast',domain:'number',tab:'display'},
  {key:'volume_raw',name:'Lydstyrke',domain:'number',tab:'display'},
  {key:'bluetooth_update_interval',name:'Bluetooth i hvile (Ready)',domain:'number',tab:'configuration'},
  {key:'bluetooth_active_update_interval',name:'Bluetooth under aktiv drift',domain:'number',tab:'configuration'},
  {key:'ble_link_connected',name:'Bluetooth-link',domain:'sensor',tab:'diagnostics'},
  {key:'phase',name:'Tilkoblingsfase',domain:'sensor',tab:'diagnostics'},
  {key:'last_advertisement_rssi',name:'RSSI',domain:'sensor',tab:'diagnostics'},
  {key:'selected_source',name:'Valgt Bluetooth-kilde',domain:'sensor',tab:'diagnostics'},
  {key:'last_error',name:'Siste Bluetooth-feil',domain:'sensor',tab:'diagnostics'},
  {key:'last_data_at',name:'Sist oppdatert (Bluetooth)',domain:'sensor',tab:'diagnostics'},
  {key:'last_successful_bt_status',name:'Sist BT-synk',domain:'sensor',tab:'diagnostics'},
  {key:'next_poll_at',name:'Neste Bluetooth-oppdatering',domain:'sensor',tab:'diagnostics'},
];
// Display-only translation of the legacy English state sensor. Raw entity state
// is left untouched so existing automations keep working.
const XZ_STATE_KEYS = {"Offline":"offline","Setup":"setup","Ready for lighting":"ready_for_lighting","Boosting":"boosting","Operation":"operation","Burnout":"burnout","Afterrun":"afterrun","Refueling":"refueling","Ventilation":"ventilation","Error":"error","Upgrading":"upgrading"};
const XZ_STATE_NB = {"offline":"Frakoblet","setup":"Oppsett","ready_for_lighting":"Klar for fyring","boosting":"Boost","operation":"Drift","burnout":"Utbrenning","afterrun":"Ettergang","refueling":"Vedpåfylling","ventilation":"Ventilasjon","error":"Feil","upgrading":"Oppdatering","unknown_state":"Ukjent tilstand"};
const XZ_TABS = [
  ['main','Hovedskjerm','mdi:fire'],
  ['operating','Driftsinnstillinger','mdi:tune-vertical'],
  ['configuration','Konfigurasjon','mdi:cog-outline'],
  ['display','Kontrollpanel','mdi:tablet'],
  ['diagnostics','Diagnostikk','mdi:bluetooth'],
];
const XZ_GLOBAL_IDS = {
  user_fan_speed:'0x50',boost_fan_speed:'0x4F',auto_start_temperature:'0x4B',
  auto_stop_temperature:'0x4C',boost_time:'0x4D',afterrun_time:'0x4E',
  boost_stop_temperature:'0x52',wanted_draft:'0x53',minimum_fan_voltage:'0x54',
  system_control:'0x55',temperature_sensor:'0x56',alarm_setpoint:'0x58',
  refire_time:'0x59',burnout_time:'0x5B',brightness_raw:'0x34',
  contrast_raw:'0x33',volume_raw:'0x32',
};
const XZ_STYLES = `
  :host{display:block;font-family:Roboto,"Segoe UI",sans-serif;--xz-accent:#25b9ed;--xz-muted:#a2a2a2}
  *{box-sizing:border-box}.frame{max-width:820px;margin:0 auto;color:#f4f4f4}
  .root{--xz-card:#1b1b1b;--xz-panel:#292929;--xz-field:#1d1d1d;--xz-line:#3c3c3c;--xz-text:#f4f4f4;--xz-muted:#b4b4b4;--xz-button:#242424;--xz-accent:#20b8ee;display:flex;flex-direction:column;color:var(--xz-text);background:var(--xz-card);border-radius:20px;border:1px solid #343434;overflow:hidden;padding:0 12px 10px}
  .frame.theme-light .root{--xz-card:#fff;--xz-panel:#f0f1f2;--xz-field:#fff;--xz-line:#d9dce0;--xz-text:#202124;--xz-muted:#68717c;--xz-button:#f7f7f7;--xz-accent:#168cc4;border-color:#e2e4e8;box-shadow:0 2px 12px #00000012}
  .head{order:1;padding:15px 0 11px;display:flex;align-items:center;justify-content:space-between;gap:12px}.head-title{font-size:1.13rem;font-weight:700}.head-battery{display:flex;align-items:center;gap:4px;flex:none;font-size:.86rem;font-weight:650;font-variant-numeric:tabular-nums;color:var(--xz-text)}.head-battery ha-icon{--mdc-icon-size:21px}
  .tabs{order:3;display:flex;justify-content:space-around;gap:2px;overflow:visible;padding:12px 0 0;margin-top:10px;border-top:1px solid var(--xz-line)}.tab{position:relative;font:inherit;color:var(--xz-text);background:transparent;border:0;border-radius:10px;padding:10px 14px;cursor:pointer;min-width:54px}.tab ha-icon{--mdc-icon-size:22px}.tab .tlabel{display:none}.tab-display ha-icon{transform:rotate(90deg)}.tab[aria-selected=true]{color:var(--xz-accent);background:color-mix(in srgb,var(--xz-accent) 18%,transparent)}.tab:hover:after{content:attr(title);position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%);z-index:5;padding:5px 8px;border-radius:6px;background:#111;color:#fff;font-size:.72rem;white-space:nowrap;box-shadow:0 2px 6px #0004}
  .panel{order:2;padding:0 0 2px;display:grid;gap:14px}.hero{background:var(--xz-panel);padding:15px 12px 12px;border-radius:16px}.hero-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.big{font-size:1.65rem;font-weight:700;line-height:1.2}.freshness{margin-top:6px;color:var(--xz-muted);font-size:.76rem;line-height:1.35}.freshness strong{color:var(--xz-text);font-weight:600}.connectivity{display:flex;align-items:center;gap:7px;flex:none;padding-top:2px}.bt-indicator{color:#858585}.bt-indicator.connected{color:#22a9ee}.connectivity ha-icon{--mdc-icon-size:22px}.radiolink{display:flex;align-items:center;gap:4px;color:var(--xz-text)}.radiolink ha-icon{--mdc-icon-size:23px}
  .signal-bars{height:19px;display:flex;align-items:flex-end;gap:3px}.signal-bar{display:block;width:4px;border-radius:2px 2px 0 0;background:#555}.signal-bar:nth-child(1){height:7px}.signal-bar:nth-child(2){height:12px}.signal-bar:nth-child(3){height:17px}.signal-bar.active{background:var(--xz-text)}
  .primary-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.stat{border-radius:13px;padding:11px;background:var(--xz-field);min-width:0;min-height:77px}.stat-head{display:flex;align-items:center;gap:7px;color:var(--xz-text);font-size:.78rem}.stat-head ha-icon{--mdc-icon-size:16px;color:var(--xz-muted)}.stat strong{display:block;overflow-wrap:anywhere;font-size:1.27rem;margin-top:9px}.duration{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:9px;font-size:.78rem}.duration strong{font-size:.95rem;font-variant-numeric:tabular-nums}.secondary-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:11px}.secondary-stat{border-radius:12px;background:var(--xz-panel);padding:9px 8px;min-width:0}.secondary-stat small{display:block;font-size:.73rem;color:var(--xz-text)}.secondary-stat strong{display:block;font-size:.86rem;margin-top:4px;overflow-wrap:anywhere}
  .group{display:grid;gap:9px}.group h4{margin:1px 0 3px;font-size:.92rem}.controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.action{font:inherit;font-size:.91rem;font-weight:600;border:1px solid var(--xz-line);border-radius:12px;padding:11px 8px;background:var(--xz-button);color:var(--xz-text);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;min-height:48px}.action ha-icon{--mdc-icon-size:19px}.controls .action-start_fire{grid-column:1/-1;min-height:58px;font-size:1rem}.action.on{color:var(--xz-accent);border-color:var(--xz-accent)}.action:disabled,.set:disabled{opacity:.48;cursor:not-allowed}
  .rowset{padding:12px;border:1px solid var(--xz-line);border-radius:12px;background:var(--xz-field);display:grid;gap:9px}.rowhead{display:flex;align-items:center;justify-content:space-between;gap:8px}.rowhead strong{font-size:.87rem}.val{font-size:.9rem;color:var(--xz-muted);font-variant-numeric:tabular-nums}.setter{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.setter input[type=range]{flex:1;min-width:100px;accent-color:var(--xz-accent);touch-action:pan-y}.setter input[type=number]{width:112px;min-width:90px;padding:9px;font:inherit;border:1px solid var(--xz-line);color:var(--xz-text);background:var(--xz-panel);border-radius:9px}.setter select{flex:1;min-width:100px;padding:9px;font:inherit;color:var(--xz-text);border:1px solid var(--xz-line);border-radius:9px;background:var(--xz-panel)}.set{font:inherit;color:var(--xz-text);background:var(--xz-button);border:1px solid var(--xz-line);border-radius:18px;padding:8px 13px;cursor:pointer}
  .warn{font-size:.78rem;color:#ff7b72;line-height:1.45}.note{font-size:.77rem;color:var(--xz-muted);line-height:1.45}.missing{color:#ff7b72;font-size:.77rem}.diag{display:grid;gap:0}.diagline{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);padding:12px 10px;background:var(--xz-field);border-bottom:1px solid var(--xz-line);gap:10px;overflow-wrap:anywhere;font-size:.84rem}.diagline:first-child{border-radius:12px 12px 0 0}.diagline:last-child{border-bottom:0;border-radius:0 0 12px 12px}.diagline span{color:var(--xz-muted)}.diagline strong{text-align:right}.tip{border:1px dashed var(--xz-line);padding:11px;border-radius:10px;font-size:.8rem;line-height:1.5;color:var(--xz-muted)}
  .footer{order:4;color:var(--xz-muted);padding:7px 12px 0;font-size:.69rem;text-align:center}.hide-header .head{display:none}
  @media(max-width:560px){.frame{width:100%}.toolbar{margin-bottom:8px}.root{border-radius:18px;padding:0 9px 8px}.head{padding-top:13px}.hero{padding:13px 10px 11px}.stat{padding:9px}.stat strong{font-size:1.1rem}.secondary-stats{gap:6px}.secondary-stat{padding:8px 6px}.tab{flex:1;padding:9px 5px;min-width:42px}.tabs{padding-top:9px}.diagline{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}}
`;
function xzEsc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function xzSlug(value){return String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');}

// Resolve entity IDs from Home Assistant's registries rather than display names.
// Shared connection cache: one registry request per browser session.
const XZ_REGISTRY_CACHE = new WeakMap();
function xzRegistries(hass) {
  const conn=hass?.connection;
  if(!conn || typeof conn.sendMessagePromise!=='function') return Promise.resolve(null);
  if(!XZ_REGISTRY_CACHE.has(conn)) {
    const result=Promise.all([
      conn.sendMessagePromise({type:'config/entity_registry/list'}),
      conn.sendMessagePromise({type:'config/device_registry/list'})
    ]).then(([entities,devices])=>({
      entities:entities.filter(e=>e.platform==='xzense' && e.device_id && e.unique_id),
      devices:devices.filter(d=>(d.identifiers||[]).some(id=>id[0]==='xzense'))
    })).catch(err=>{XZ_REGISTRY_CACHE.delete(conn);console.warn('Xzense registry lookup failed',err);return null;});
    XZ_REGISTRY_CACHE.set(conn,result);
  }
  return XZ_REGISTRY_CACHE.get(conn);
}
function xzDevices(registry) {
  if(!registry)return [];
  const ids=new Set(registry.entities.map(e=>e.device_id));
  return registry.devices.filter(d=>ids.has(d.id));
}
function xzDeviceId(registry,configured) {
  const devices=xzDevices(registry);
  if(configured)return devices.some(d=>d.id===configured)?configured:null;
  return devices.length===1?devices[0].id:null;
}
function xzEntityId(registry,device,key,domain) {
  if(!registry || !device)return null;
  const matches=registry.entities.filter(e=>e.device_id===device &&
    e.entity_id.startsWith(domain+'.') && e.unique_id.endsWith('_'+key));
  return matches.length===1?matches[0].entity_id:null;
}
class XzenseCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this._config={};this._hass=null;this._tab='main';this._theme='light';this._lastProblem='';this._registry=null;this._registryLoading=false;this._dragging=false;this._pendingNumbers=new Map();}
  setConfig(config){this._config={title:'Xzense peisvifte',theme:'system',...config,entities:{...(config.entities||{})},labels:{...(config.labels||{})}};this._theme=this._resolveTheme();this._render();}
  set hass(hass){this._hass=hass;this._theme=this._resolveTheme();this._loadRegistry();for(const [key,pending] of this._pendingNumbers){const state=this._state(key)?.state;if(state!=null&&state!==''&&Number(state)===pending.value){clearTimeout(pending.timer);this._pendingNumbers.delete(key);}}if(this._dragging||this.shadowRoot.activeElement?.matches('input[type=number],select'))return;this._render();}
  _loadRegistry(){if(this._registryLoading||this._registry||!this._hass)return;this._registryLoading=true;xzRegistries(this._hass).then(registry=>{this._registry=registry;this._registryLoading=false;this._render();});}
  static getConfigElement(){return document.createElement('xzense-card-editor');}
  static getStubConfig(){return {type:'custom:xzense-card',title:'Xzense peisvifte',entities:{}};}
  getCardSize(){return 6;}
  _resolveTheme(){const choice=this._config.theme||'system';if(choice==='dark'||choice==='light')return choice;const dark=typeof this._hass?.themes?.darkMode==='boolean'?this._hass.themes.darkMode:!!window.matchMedia?.('(prefers-color-scheme: dark)').matches;return dark?'dark':'light';}
  _field(key){return XZ_FIELDS.find(f=>f.key===key);}
  _label(key){return this._config.labels?.[key] || this._field(key)?.name || key;}
  _entity(key){
    const manually=this._config.entities?.[key];
    if(manually)return manually;
    if(!this._hass)return null;
    const field=this._field(key);if(!field)return null;
    if(this._registry){
      const device=xzDeviceId(this._registry,this._config.device);
      // Never guess across devices or renamed entities.
      return xzEntityId(this._registry,device,key,field.domain);
    }
    // No registry yet: hold off rather than controlling an unrelated entity.
    return null;
  }
  _state(key){const id=this._entity(key);return id?this._hass?.states?.[id]:null;}
  _translatedDeviceState(raw){
    const key=XZ_STATE_KEYS[String(raw)] || (Object.hasOwn(XZ_STATE_NB,String(raw))?String(raw):null);
    if(!key){const unknown=String(raw).match(/^Unknown \((\d+)\)$/);return unknown?`Ukjent tilstand (${unknown[1]})`:raw;}
    const translationId=`component.xzense.entity.sensor.device_state_localized.state.${key}`;
    const localized=typeof this._hass?.localize==='function'?this._hass.localize(translationId):null;
    return localized && localized!==translationId ? localized : (XZ_STATE_NB[key] || raw);
  }
  _format(key){
    const s=this._state(key);
    if(!s||!s.state||['unavailable','unknown'].includes(s.state))return '–';
    if(key==='device_state_localized')return this._translatedDeviceState(s.state);
    if(['bluetooth_update_interval','bluetooth_active_update_interval'].includes(key)&&Number(s.state)===0)return 'Kontinuerlig';
    return s.state+(s.attributes?.unit_of_measurement?' '+s.attributes.unit_of_measurement:'');
  }
  _lastUpdatedInfo(){
    const rawSensor=this._state('last_successful_bt_status')?.attributes?.timestamp_iso||this._state('last_data_at')?.state;
    const valid=value=>value && !['unavailable','unknown','none'].includes(String(value).toLowerCase());
    const raw=valid(rawSensor)?rawSensor:
      ['chimney_temperature','device_state','inside_temperature','outside_temperature','pressure']
        .map(key=>this._state(key)?.attributes?.last_data_at).find(valid);
    if(!raw || ['unavailable','unknown','none'].includes(String(raw).toLowerCase()))return {time:'Ingen data ennå',age:'',stale:false};
    const stamp=new Date(raw), timestamp=stamp.getTime();
    if(!Number.isFinite(timestamp))return {time:'Ukjent tidspunkt',age:'',stale:false};
    const seconds=Math.max(0,Math.floor((Date.now()-timestamp)/1000));
    const age=seconds<60?'nettopp':seconds<3600?`for ${Math.floor(seconds/60)} min siden`:seconds<86400?`for ${Math.floor(seconds/3600)} t siden`:`for ${Math.floor(seconds/86400)} d siden`;
    const stale=seconds>=172800;
    const problem=this._state('last_error')?.state;
    const hasError=valid(problem)&&!['none','no error','ingen feil','ok'].includes(String(problem).toLowerCase());
    const local=this._state('last_successful_bt_status')?.state;
    const date=valid(local)?local:stamp.toLocaleString('nb-NO',{timeZone:this._hass?.config?.time_zone||'Europe/Oslo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}).replace(', ',' kl. ');
    return {time:(stale||hasError)?date:age,age,stale:stale||hasError};
  }
  _lastUpdatedLine(){const info=this._lastUpdatedInfo();return `${info.time} (${info.age})`;}
  _ready(key){const e=this._state(key);if(!e || e.state==='unavailable')return false;return this._field(key)?.domain==='button' || e.state!=='unknown';}
  _tabButton(t){const icon=this._config.icons?.[`tab_${t[0]}`]||t[2];return `<button class="tab tab-${t[0]}" title="${xzEsc(t[1])}" aria-label="${xzEsc(t[1])}" data-tab="${t[0]}" aria-selected="${this._tab===t[0]}"><ha-icon icon="${xzEsc(icon)}"></ha-icon> <span class="tlabel">${t[1]}</span></button>`;}
  _stat(key,icon=''){return `<div class="stat"><div class="stat-head">${icon?`<ha-icon icon="${xzEsc(icon)}"></ha-icon>`:''}<span>${xzEsc(this._label(key))}</span></div><strong>${xzEsc(this._format(key))}</strong></div>`;}
  _secondaryStat(key){return `<div class="secondary-stat"><small>${xzEsc(this._label(key))}</small><strong>${xzEsc(this._format(key))}</strong></div>`;}
  _batteryIndicator(){const raw=this._state('battery')?.state;const percent=Number(raw);const valid=raw!==undefined&&raw!==null&&String(raw).trim()!==''&&Number.isFinite(percent)&&percent>=0&&percent<=100;const level=valid?Math.round(percent):0;const icon=!valid?'mdi:battery-unknown':level===100?'mdi:battery':level===0?'mdi:battery-outline':`mdi:battery-${Math.min(90,Math.max(10,Math.ceil(level/10)*10))}`;const label=valid?`Batteri kontrollpanel: ${level} %`:'Batteri kontrollpanel: ukjent';return `<div class="head-battery" title="${xzEsc(label)}" aria-label="${xzEsc(label)}"><ha-icon icon="${icon}"></ha-icon><span>${valid?`${level} %`:'–'}</span></div>`;}
  _radioLink(){const raw=this._state('signal_strength')?.state;const number=Number(raw);const valid=raw!==undefined&&raw!==null&&String(raw).trim()!==''&&Number.isInteger(number)&&number>=0&&number<=3;const level=valid?number:0;const label=valid?`Radiolink signalstyrke ${level} av 3`:'Radiolink signalstyrke ukjent';const bars=[1,2,3].map(i=>`<span class="signal-bar${valid&&level>=i?' active':''}"></span>`).join('');return `<div class="radiolink" role="img" aria-label="${xzEsc(label)}" title="${xzEsc(label)}"><ha-icon icon="mdi:z-wave"></ha-icon><span class="signal-bars" aria-hidden="true">${bars}</span></div>`;}
  _action(key,icon){const e=this._state(key);const linked=!!this._entity(key);const ready=this._ready(key);const on=e?.state==='on';const afterrun=key==='start_fire' && /afterrun|ettergang/i.test(this._state('device_state_localized')?.state||'');const label=afterrun&&!this._config.labels?.start_fire?'Start ny fyring':this._label(key);icon=this._config.icons?.[key]||icon;return `<button class="action action-${key} ${on?'on':''}" data-action="${key}" ${ready?'':'disabled'} title="${xzEsc(linked?'':`Velg riktig entitet i kortredigeringen: ${label}`)}"><ha-icon icon="${xzEsc(icon)}"></ha-icon>${xzEsc(label)}${!linked?' ⚠':''}</button>`;}
  _numeric(key,slider=false,customLabel='',autoSaveOnRelease=false){const e=this._state(key), a=e?.attributes||{}, v=this._pendingNumbers.get(key)?.value??e?.state, ready=this._ready(key), num=ready?Number(v):NaN, label=customLabel||this._label(key);
    const low=Number.isFinite(Number(a.min))?Number(a.min):(slider?0:0),high=Number.isFinite(Number(a.max))?Number(a.max):(slider?100:100),step=Number(a.step)>0?Number(a.step):1;
    const shown=Number.isFinite(num)?String(num):'';
    const releaseAttr=autoSaveOnRelease?`data-number-save-on-release="${key}"`:'';
    const inp=slider?`<input type="range" aria-label="${xzEsc(label)}" data-number="${key}" ${releaseAttr} min="${low}" max="${high}" step="${step}" value="${shown||low}" ${ready?'':'disabled'}>`:
    `<input type="number" data-number="${key}" min="${low}" max="${high}" step="${step}" value="${shown}" ${ready?'':'disabled'} aria-label="${xzEsc(label)}">`;
    let factory='';
    if(a.factory_reference!==null&&a.factory_reference!==undefined){
      const value=`${xzEsc(a.factory_reference)}${xzEsc(a.unit_of_measurement?' '+a.unit_of_measurement:'')}`;
      const reference=String(a.factory_reference_note||'');
      if(key==='boost_stop_temperature')factory=`<div class="note">Kontrollreferanse: ${value}. Manualen oppgir 150 °C.</div>`;
      else if(key==='minimum_fan_voltage')factory=`<div class="note">Manualreferanse: ${value}. RS009-41 krever minst 100 V.</div>`;
      else factory=`<div class="note">Fabrikkstandard: ${value}</div>`;
    }
    const voltageWarning=key==='minimum_fan_voltage'&&a.under_motor_minimum?'<div class="warn">RS009-41 er aktivert, men kontrollpanelet står under 100 V. Velg en verdi fra 100 til 120 V og lagre.</div>':'';
    const saveButton=autoSaveOnRelease?'':`<button class="set" data-number-save="${key}" ${ready?'':'disabled'}>Lagre</button>`;
    const display=this._pendingNumbers.has(key)?`${shown}${a.unit_of_measurement?' '+a.unit_of_measurement:''}`:this._format(key);
    return `<div class="rowset"><div class="rowhead"><strong>${xzEsc(label)}</strong><span class="val">${xzEsc(display)}</span></div><div class="setter">${inp}${saveButton}</div>${autoSaveOnRelease?'<div class="note">Verdien lagres når du slipper slideren.</div>':''}${factory}${voltageWarning}${!this._entity(key)?'<span class="missing">Entitet må velges i kortredigeringen</span>':''}</div>`;
  }
  _mode(key){const e=this._state(key),ready=this._ready(key),options=e?.attributes?.options||[];return `<div class="rowset"><div class="rowhead"><strong>${xzEsc(this._label(key))}</strong><span class="val">${xzEsc(this._format(key))}</span></div><div class="setter"><select data-select="${key}" ${ready?'':'disabled'}>${options.map(o=>`<option value="${xzEsc(o)}" ${e?.state===o?'selected':''}>${xzEsc(o)}</option>`).join('')}</select><button data-select-save="${key}" class="set" ${ready?'':'disabled'}>Lagre</button></div></div>`;}
  _toggle(key,experimental=false){const e=this._state(key);const ready=this._ready(key);return `<div class="rowset"><div class="rowhead"><strong>${xzEsc(this._label(key))}</strong><span class="val">${xzEsc(this._format(key))}</span></div><div class="setter"><button data-toggle="${key}" class="action ${e?.state==='on'?'on':''}" ${ready?'':'disabled'}><ha-icon icon="mdi:toggle-switch${e?.state==='on'?'':'-off'}"></ha-icon>${e?.state==='on'?'Slå av':'Slå på'}</button></div>${experimental?'<span class="warn">Eksperimentell GLOBAL 0x56-kontroll. Slått av = ingen automatisk temperaturbasert start/stopp. Kontroller panelet etter endring.</span>':''}</div>`;}
  _main(){const last=this._lastUpdatedInfo();const linked=this._state('ble_link_connected')?.state==='on';const freshness=last.stale?`Sist oppdatert: <strong>${xzEsc(last.time)}</strong>`:`Oppdatert <strong>${xzEsc(last.time)}</strong>`;return `<div class="hero"><div class="hero-top"><div><div class="big">${xzEsc(this._format('device_state_localized'))}</div></div><div class="connectivity"><ha-icon class="bt-indicator ${linked?'connected':''}" title="Bluetooth ${linked?'tilkoblet':'frakoblet'}" icon="mdi:bluetooth"></ha-icon>${this._radioLink()}</div></div><div class="freshness">${freshness}</div><div class="primary-stats">${this._stat('chimney_temperature','mdi:thermometer')}${this._stat('fan_speed','mdi:fan')}</div><div class="duration"><span>${xzEsc(this._label('fire_duration'))}</span><strong>${xzEsc(this._format('fire_duration'))}</strong></div></div><div class="group"><h4>Fyring og ventilasjon</h4><div class="controls">${this._action('start_fire','mdi:fire')}${this._action('refuel','mdi:forest')}${this._action('stop_fire','mdi:fire-off')}${this._action('boost','mdi:turbine')}${this._action('ventilation','mdi:fan')}</div></div><div class="group">${this._numeric('user_fan_speed',true,'Innstilt viftehastighet',true)}</div><div class="secondary-stats">${this._secondaryStat('inside_temperature')}${this._secondaryStat('outside_temperature')}${this._secondaryStat('pressure')}</div>`;}
  _operating(){return `<div class="group"><h4>Hastigheter</h4>${this._numeric('user_fan_speed',true)}${this._numeric('boost_fan_speed',true)}</div><div class="group"><h4>Temperaturer</h4>${['auto_start_temperature','auto_stop_temperature','boost_stop_temperature','alarm_setpoint'].map(k=>this._numeric(k)).join('')}</div><div class="group"><h4>Tider</h4>${['boost_time','afterrun_time','refire_time','burnout_time'].map(k=>this._numeric(k)).join('')}</div><div class="group"><h4>Viftegrense</h4>${this._numeric('minimum_fan_voltage')}</div>`;}
  _configuration(){return `<div class="group"><h4>Bluetooth</h4><div class="note">0 = kontinuerlig Bluetooth. Hvile (Ready): 0–120 min, standard 10. Aktiv (Boosting, Operation, Afterrun og Ventilation): 0–600 sekunder, standard 60. Knappetrykk kobler til ved behov. Verdier beholdes ved frakobling.</div>${this._numeric('bluetooth_update_interval',true)}${this._numeric('bluetooth_active_update_interval',true)}</div><div class="group"><h4>Viftetype</h4><div class="note">RS009-41 på: minste viftespenning begrenses lokalt til 100–120 V. Av: 80–120 V. Valget endrer ikke spenningen på kontrollpanelet automatisk.</div>${this._toggle('rs009_41_motor')}</div><div class="group"><h4>Pipetrekk (installasjon)</h4><div class="note">Dette er lagret installasjonsverdi og ikke målt pipetrekk. Ingen XTP-trykksensor er montert.</div>${this._numeric('wanted_draft')}</div>${this._mode('system_control')}${this._toggle('temperature_sensor')}<div class="note">Trykkstyring (XTP), språk og firmwareoppdatering er bevisst ikke eksponert.</div>`;}
  _display(){return `<div class="note">Displayinnstillinger fra Xzense-panelet, 0–100 %. Verdiene skrives først når du trykker Lagre.</div>${['brightness_raw','contrast_raw','volume_raw'].map(k=>this._numeric(k,true)).join('')}`;}
  _diagnostics(){return `<div class="diag">${['ble_link_connected','phase','last_successful_bt_status','next_poll_at','last_advertisement_rssi','selected_source','last_error'].map(k=>`<div class="diagline"><span>${xzEsc(this._label(k))}</span><strong>${xzEsc(this._format(k))}</strong></div>`).join('')}</div><div class="note">Fullstendig protokolldiagnostikk er tilgjengelig i Home Assistants integrasjonsdiagnostikk.</div>`;}
  _render(){if(!this._config||this._dragging)return;const contents={main:()=>this._main(),operating:()=>this._operating(),configuration:()=>this._configuration(),display:()=>this._display(),diagnostics:()=>this._diagnostics()};
    const devices=xzDevices(this._registry);
    const mustChoose=devices.length>1&&!xzDeviceId(this._registry,this._config.device);
    const missing=XZ_FIELDS.filter(f=>f.tab===this._tab&&!this._entity(f.key)).length;
    this.shadowRoot.innerHTML=`<style>${XZ_STYLES}</style><div class="frame theme-${this._theme}"><ha-card class="root ${this._config.hide_header?'hide-header':''}"><div class="head"><div class="head-title">${xzEsc(this._config.title||'Xzense peisvifte')}</div>${this._batteryIndicator()}</div><div class="panel">${contents[this._tab]()}${mustChoose?'<div class="tip">Flere Xzense-enheter funnet. Velg riktig enhet i kortredigeringen.</div>':''}${missing?`<div class="tip">${missing} felt mangler entitetskobling i denne fanen. Kontroller enhetsvalg under <strong>Rediger kort</strong> eller velg en entitet manuelt.</div>`:''}${this._lastProblem?`<div class="warn">${xzEsc(this._lastProblem)}</div>`:''}</div><div class="tabs">${XZ_TABS.map(t=>this._tabButton(t)).join('')}</div><div class="footer">Xzense 0.6.3</div></ha-card></div>`;
    this.shadowRoot.querySelectorAll('[data-tab]').forEach(n=>n.addEventListener('click',()=>{this._tab=n.dataset.tab;this._lastProblem='';this._render()}));
    this.shadowRoot.querySelectorAll('[data-action]').forEach(n=>n.addEventListener('click',()=>this._doAction(n.dataset.action)));
    this.shadowRoot.querySelectorAll('[data-toggle]').forEach(n=>n.addEventListener('click',()=>this._doAction(n.dataset.toggle)));
    this.shadowRoot.querySelectorAll('[data-number-save]').forEach(n=>n.addEventListener('click',()=>this._numberSave(n.dataset.numberSave)));
    this.shadowRoot.querySelectorAll('[data-number-save-on-release]').forEach(n=>{
      const finish=()=>{this._dragging=false;window.removeEventListener('pointerup',finish);window.removeEventListener('pointercancel',finish);};
      n.addEventListener('pointerdown',()=>{this._dragging=true;window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);});
      n.addEventListener('pointerup',finish);
      n.addEventListener('pointercancel',()=>{finish();this._render();});
      n.addEventListener('input',()=>{const label=n.closest('.rowset')?.querySelector('.val');if(label)label.textContent=`${n.value} %`;});
      n.addEventListener('change',()=>{finish();this._saveSlider(n.dataset.numberSaveOnRelease,n.value);});
      n.addEventListener('blur',finish);
    });
    this.shadowRoot.querySelectorAll('[data-select-save]').forEach(n=>n.addEventListener('click',()=>this._selectSave(n.dataset.selectSave)));
  }
  async _send(domain, service, key, extra={}){const id=this._entity(key);if(!id){this._lastProblem=`Ingen entitet knyttet til ${this._label(key)}.`;this._render();return;}
    if(!this._ready(key)){this._lastProblem=`${this._label(key)} er utilgjengelig.`;this._render();return;}
    try{await this._hass.callService(domain,service,{entity_id:id,...extra});this._lastProblem='';this._render();return true;}
    catch(err){this._lastProblem=`Kunne ikke styre ${this._label(key)}: ${err?.message||err}`;this._render();return false;}}
  _doAction(key){const f=this._field(key);if(!f)return;
    if(f.domain==='button')return this._send('button','press',key);
    if(f.domain==='switch'){
      const on=this._state(key)?.state==='on';
      if(key==='temperature_sensor'&&on&&!confirm('Deaktivere temperaturprobe? Dette deaktiverer også automatisk temperaturbasert start og stopp. Kontrollér endringen på Xzense-panelet.'))return;
      return this._send('switch',on?'turn_off':'turn_on',key);
    }
  }
  async _saveSlider(key,raw){const value=Number(raw),input=this.shadowRoot.querySelector(`[data-number="${key}"]`);if(!input||!Number.isFinite(value)||value<Number(input.min)||value>Number(input.max))return;
    const previous=this._pendingNumbers.get(key);if(previous)clearTimeout(previous.timer);
    const pending={value,timer:null};pending.timer=setTimeout(()=>{if(this._pendingNumbers.get(key)!==pending)return;this._pendingNumbers.delete(key);this._lastProblem='Viftehastigheten ble ikke bekreftet av Xzense. Kontroller forbindelsen og prøv igjen.';this._render();},120000);
    this._pendingNumbers.set(key,pending);const ok=await this._send('number','set_value',key,{value});
    if(!ok&&this._pendingNumbers.get(key)===pending){clearTimeout(pending.timer);this._pendingNumbers.delete(key);this._render();}}
  _numberSave(key){const input=this.shadowRoot.querySelector(`[data-number="${key}"]`);const value=Number(input?.value);
    if(!input||!Number.isFinite(value))return;const min=Number(input.min),max=Number(input.max);
    if(value<min||value>max){this._lastProblem=`${this._label(key)} må være mellom ${min} og ${max}.`;this._render();return;}
    return this._send('number','set_value',key,{value});
  }
  _selectSave(key){const select=this.shadowRoot.querySelector(`[data-select="${key}"]`);if(select)return this._send('select','select_option',key,{option:select.value});}
}
class XzenseCardEditor extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this._config={type:'custom:xzense-card',title:'Xzense peisvifte',theme:'system',entities:{},labels:{},icons:{}};this._hass=null;this._registry=null;this._registryLoading=false;}
  setConfig(config){this._config={theme:'system',...config,entities:{...(config.entities||{})},labels:{...(config.labels||{})},icons:{...(config.icons||{})}};this._render();}
  set hass(hass){this._hass=hass;this._loadRegistry();if(this.shadowRoot.activeElement?.matches('input,select'))return;this._render();}
  _loadRegistry(){if(this._registryLoading||this._registry||!this._hass)return;this._registryLoading=true;xzRegistries(this._hass).then(registry=>{this._registry=registry;this._registryLoading=false;this._render();});}
  _changed(){this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:{...this._config}},bubbles:true,composed:true}));}
  _render(){const ent=this._config.entities||{};const labels=this._config.labels||{};
    const devices=xzDevices(this._registry);const configured=this._config.device||'';
    const theme=this._config.theme||'system';
    const deviceOptions=devices.map(d=>`<option value="${xzEsc(d.id)}" ${configured===d.id?'selected':''}>${xzEsc(d.name_by_user||d.name||'Xzense')} (${xzEsc((d.identifiers||[]).find(i=>i[0]==='xzense')?.[1]||d.id)})</option>`).join('');
    const groups=[['Hovedskjerm','main'],['Driftsinnstillinger','operating'],['Konfigurasjon','configuration'],['Kontrollpanel','display'],['Diagnostikk','diagnostics']];
    const rows=groups.map(([name,tab])=>`<section><h3>${name}</h3>${XZ_FIELDS.filter(f=>f.tab===tab).map(f=>{
      const options=Object.keys(this._hass?.states||{}).filter(e=>e.startsWith(f.domain+'.'));
      const selected=ent[f.key]||'';
      const displayList=options.sort((a,b)=>{const aa=a.includes('xzense')?0:1,bb=b.includes('xzense')?0:1;return aa-bb||a.localeCompare(b)});
      return `<div class="field"><label for="map_${f.key}">${xzEsc(f.name)}</label><select id="map_${f.key}" data-entity="${f.key}"><option value="">Automatisk (kun sikker match)</option>${selected&&!displayList.includes(selected)?`<option selected value="${xzEsc(selected)}">${xzEsc(selected)} (ikke tilgjengelig)</option>`:''}${displayList.map(id=>`<option value="${xzEsc(id)}" ${selected===id?'selected':''}>${xzEsc(id)} · ${xzEsc(this._hass.states[id]?.attributes?.friendly_name||'')}</option>`).join('')}</select><input data-label="${f.key}" aria-label="Visningsnavn ${xzEsc(f.name)}" placeholder="Visningsnavn (valgfritt)" value="${xzEsc(labels[f.key]||'')}"></div>`;
    }).join('')}</section>`).join('');
    const iconDefs=[['start_fire','Start fyring','mdi:fire'],['refuel','Legg inn ved','mdi:forest'],['stop_fire','Avslutt','mdi:fire-off'],['boost','Boost','mdi:turbine'],['ventilation','Ventilasjon','mdi:fan'],...XZ_TABS.map(t=>[`tab_${t[0]}`,`Fane: ${t[1]}`,t[2]])];
    const iconRows=iconDefs.map(([key,label,def])=>`<label>${label}<input data-icon="${key}" value="${xzEsc(this._config.icons?.[key]||'')}" placeholder="${def}"></label>`).join('');
    this.shadowRoot.innerHTML=`<style>*{box-sizing:border-box} .wrap{display:grid;gap:13px;color:var(--primary-text-color)}label{font-size:.81rem;display:block;margin-bottom:5px;font-weight:600}input,select{display:block;width:100%;font:inherit;font-size:.87rem;border:1px solid var(--divider-color,#bbb);border-radius:7px;padding:8px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#222)}section{border-top:1px solid var(--divider-color,#ccc);padding-top:8px}section h3{font-size:.96rem}.field{margin-bottom:13px;display:grid;gap:6px}.info{font-size:.8rem;line-height:1.5;color:var(--secondary-text-color,#666)}</style><div class="wrap"><label>Overskrift<input id="title" value="${xzEsc(this._config.title||'Xzense peisvifte')}"></label><label>Fargetema<select id="card-theme"><option value="system" ${theme==='system'?'selected':''}>Følg Home Assistant</option><option value="dark" ${theme==='dark'?'selected':''}>Mørkt</option><option value="light" ${theme==='light'?'selected':''}>Lyst</option></select></label><div class="info">System følger lys- eller mørkmodus valgt i Home Assistant.</div><label><input id="hide-header" type="checkbox" ${this._config.hide_header?'checked':''}> Skjul overskrift</label><div class="info">Entitetene kobles automatisk fra Xzense-integrasjonens enhetsregister, også om du endrer navn på dem. Ved flere Xzense-kontrollpaneler velger du enhet. Manuell overstyring er valgfri.</div><label>Xzense-enhet<select id="xz-device"><option value="">Automatisk (én Xzense-enhet)</option>${deviceOptions}</select></label><section><h3>Ikoner</h3><div class="info">Skriv et ikonnavn, for eksempel mdi:fire. Tomt felt bruker standardikonet.</div>${iconRows}</section>${rows}</div>`;
    this.shadowRoot.getElementById('title').addEventListener('change',e=>{this._config.title=e.target.value;this._changed()});
    this.shadowRoot.getElementById('card-theme').addEventListener('change',e=>{this._config.theme=e.target.value;this._changed()});
    this.shadowRoot.getElementById('hide-header').addEventListener('change',e=>{this._config.hide_header=e.target.checked;this._changed()});
    this.shadowRoot.querySelectorAll('[data-icon]').forEach(el=>el.addEventListener('change',e=>{const key=e.target.dataset.icon;this._config.icons={...(this._config.icons||{})};if(e.target.value.trim())this._config.icons[key]=e.target.value.trim();else delete this._config.icons[key];this._changed()}));
    this.shadowRoot.getElementById('xz-device').addEventListener('change',e=>{if(e.target.value)this._config.device=e.target.value;else delete this._config.device;this._changed()});
    this.shadowRoot.querySelectorAll('[data-entity]').forEach(el=>el.addEventListener('change',e=>{const key=e.target.dataset.entity;this._config.entities={...(this._config.entities||{})};if(e.target.value)this._config.entities[key]=e.target.value;else delete this._config.entities[key];this._changed()}));
    this.shadowRoot.querySelectorAll('[data-label]').forEach(el=>el.addEventListener('change',e=>{const key=e.target.dataset.label;this._config.labels={...(this._config.labels||{})};if(e.target.value.trim())this._config.labels[key]=e.target.value.trim();else delete this._config.labels[key];this._changed()}));
  }
}
if(!customElements.get('xzense-card'))customElements.define('xzense-card',XzenseCard);
if(!customElements.get('xzense-card-editor'))customElements.define('xzense-card-editor',XzenseCardEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='xzense-card'))window.customCards.push({type:'xzense-card',name:'Xzense peisvifte',description:'Xzense med automatisk enhets- og entitetskobling',preview:true});
console.info('%c Xzense Dashboard 0.6.3','color:#1976d2;font-weight:bold');
