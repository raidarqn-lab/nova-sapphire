// Shared event controls use ranking terminology in some languages. Weekly only lists totals.
const keys=['vs','donations','chart','jump','none','unpublished','updated','earlier','later'];
const labels={pl:"Twoje punkty VS|Twoje darowizny|Pokaż mój wykres|Pokaż mój wiersz|Nie znaleziono graczy|Nie opublikowano jeszcze wyników graczy za ten tydzień.|Ostatnia aktualizacja|Wcześniejsze wyniki|Późniejsze wyniki",

 en:'Your VS points|Your donations|View my chart|Show my row|No matching players|No player totals published for this week yet.|Updated|Earlier results|Later results',
 ar:'نقاط VS الخاصة بك|تبرعاتك|عرض مخططي|عرض صفّي|لا يوجد لاعبون مطابقون|لم تُنشر إجماليات اللاعبين لهذا الأسبوع بعد.|آخر تحديث|نتائج أقدم|نتائج أحدث',
 fr:'Vos points VS|Vos dons|Mon graphique|Ma ligne|Aucun joueur trouvé|Les totaux des joueurs pour cette semaine ne sont pas encore publiés.|Mis à jour à|Résultats précédents|Résultats suivants',
 es:'Tus puntos VS|Tus donaciones|Ver mi gráfica|Ver mi fila|No se encontraron jugadores|Aún no se han publicado los totales de esta semana.|Actualizado a las|Resultados anteriores|Resultados posteriores',
 de:'Deine VS-Punkte|Deine Spenden|Mein Diagramm|Meine Zeile|Keine passenden Spieler|Für diese Woche wurden noch keine Spielersummen veröffentlicht.|Aktualisiert um|Frühere Ergebnisse|Spätere Ergebnisse',
 pt:'Seus pontos VS|Suas doações|Ver meu gráfico|Ver minha linha|Nenhum jogador encontrado|Os totais dos jogadores desta semana ainda não foram publicados.|Atualizado às|Resultados anteriores|Resultados seguintes',
 ko:'내 VS 점수|내 기부|내 그래프 보기|내 행 보기|일치하는 플레이어가 없습니다|이번 주 플레이어별 합계가 아직 공개되지 않았습니다.|업데이트 시간|이전 결과|다음 결과',
 id:'Poin VS Anda|Donasi Anda|Lihat grafik saya|Baris saya|Pemain tidak ditemukan|Total pemain minggu ini belum diterbitkan.|Diperbarui|Hasil sebelumnya|Hasil berikutnya',
 vi:'Điểm VS của bạn|Đóng góp của bạn|Xem biểu đồ của tôi|Xem dòng của tôi|Không tìm thấy người chơi|Chưa công bố tổng điểm của người chơi trong tuần này.|Cập nhật lúc|Kết quả trước|Kết quả sau',
 'zh-CN':'我的 VS 积分|我的捐献|查看我的图表|查看我的行|未找到匹配的玩家|本周玩家的合计数据尚未公布。|更新时间|较早的结果|较新的结果',
 'zh-TW':'我的 VS 積分|我的捐獻|查看我的圖表|查看我的列|找不到符合的玩家|本週玩家的合計資料尚未公布。|更新時間|較早的結果|較新的結果'
};
export function weekLabels(lang){
 const words=(labels[lang]||labels.en).split('|');
 return Object.fromEntries(keys.map((key,i)=>[key,words[i]]));
}
