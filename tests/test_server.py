import unittest
from server import parse_horse_history_text

class TestHorseHistoryParser(unittest.TestCase):
    def test_jra_normal_race(self):
        text = "\t2026年10月11日\t東京\tアイルランド GⅡ\t芝1800\t良\t16\t1\t1\t川田 将雅\t56.0\t496\t1:44.4\t114\t(ジョスラン)"
        res = parse_horse_history_text(text)
        self.assertEqual(len(res), 1)
        r = res[0]
        self.assertEqual(r['date'], '26/10')
        self.assertEqual(r['course'], '東京')
        self.assertEqual(r['raceTitle'], 'アイルランド GⅡ')
        self.assertEqual(r['surface'], '芝')
        self.assertEqual(r['dist'], 1800)
        self.assertEqual(r['cond'], '良')
        self.assertEqual(r['rank'], 1)
        self.assertEqual(r['weight'], '496kg')
        self.assertEqual(r['time'], '1:44.4')

    def test_nar_race_with_empty_popularity_column(self):
        # 地方交流重賞は人気列(cols[6])が空欄になる
        text = "\t2026年7月1日\t大井\t帝王賞 JpnⅠ\tダ2000\t稍重\t14\t\t2\t戸崎 圭太\t57.0\t512\t2:02.8\t\t"
        res = parse_horse_history_text(text)
        self.assertEqual(len(res), 1)
        r = res[0]
        self.assertEqual(r['course'], '大井')
        self.assertEqual(r['surface'], 'ダ')
        self.assertEqual(r['dist'], 2000)
        self.assertEqual(r['rank'], 2)
        self.assertEqual(r['weight'], '512kg')

    def test_skip_birthday_line(self):
        text = "生年月日\t2021年3月15日\n\t2026年10月11日\t京都\t京都大賞典 GⅡ\t芝2400\t稍重\t18\t2\t3\t松山 弘平\t55.0\t476\t2:24.2"
        res = parse_horse_history_text(text)
        self.assertEqual(len(res), 1)
        self.assertEqual(res[0]['course'], '京都')

    def test_aborted_race(self):
        text = "\t2026年3月1日\t中山\tマーチS GⅢ\tダ1800\t稍重\t16\t5\t中止\t菱田 裕二\t57.0\t486\t"
        res = parse_horse_history_text(text)
        self.assertEqual(len(res), 1)
        self.assertEqual(res[0]['rank'], '中止')

if __name__ == '__main__':
    unittest.main()
