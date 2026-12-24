cd price
for a in "area=606498&checkIn=2027-03-10 hak_yumoto" "area=62035&checkIn=2027-03-10 hak_gora" "area=606492&checkIn=2027-03-10 hak_miya" "area=32793&checkIn=2027-02-10 gok_kudle" "area=639916&checkIn=2027-02-10 gok_main"; do
 set -- $a
 for t in 1 2 3; do [ -s raw/$2.json ] && break; timeout 200 node srch3.js "$1&los=2&hotelReviewScore=8" raw/$2.json; done
 echo "done $2"
done
