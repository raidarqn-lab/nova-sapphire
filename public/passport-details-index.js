import {t,locale} from './intake-i18n.js?v=zh-1';
import {thpCopy} from './thp-copy.js?v=1';
import {baseText} from './base-collection-i18n.js?v=zh-1';

// Index translated headings and labels without constructing the editor or reading member values.
export function detailSearchEntries(context){
 const lang=locale(),power=thpCopy[lang]||thpCopy.en;
 const field=(target,title,keys=[],extra='')=>({
  context,kind:'field',target,title,text:[...keys.map(key=>t(key)),extra].join(' ').trim()
 });
 return [
  field('details-squads',t('squads'),['squadHelp','fourth','type','power']),
  field('details-power',power.label,['professionLevel','kills','hqLevel'],'THP '+power.help),
  field('details-coupons',t('coupons'),['couponHelp']),
  field('details-profession',t('profession'),['professionSummary','preferredLanguage','skill']),
  field('base-collection',baseText(lang,'title'),[],['help','other','browse'].map(key=>baseText(lang,key)).join(' ')),
  field('details-alts',t('altsTitle'),['altsHelp','isMainAccount','hasAlts','altName','server','playerId']),
  field('details-hours',t('hoursTitle'),['hoursHelp','timezone','timeBlocks','timezoneHelp','dayAvailability']),
  field('details-gifts',t('giftsTitle'),['giftsHelp','hasGifts','willing','giftCount'])
 ];
}
