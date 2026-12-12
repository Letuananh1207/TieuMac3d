import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/journey.dart';

/// Tên vùng phía Flutter khớp bản đồ truyền tống — một nguồn là `design/scene/ban-do/ban-do.json` (R-HANH-1, V-50).
void main() {
  final map = jsonDecode(File('../design/scene/ban-do/ban-do.json').readAsStringSync()) as Map<String, dynamic>;
  final places = {
    for (final p in (map['noi'] as List).cast<Map<String, dynamic>>()) p['id'] as String: p['ten'] as String,
  };

  test('R-HANH-1 (V-360): regionNames trùng ten của ban-do.json cùng mã, đủ 3 nơi còn giữ', () {
    expect(regionNames.length, 3);
    expect(regionNames.keys.toSet(), places.keys.toSet());
    for (final e in regionNames.entries) {
      expect(places[e.key], e.value, reason: 'vùng ${e.key}');
    }
  });

  test('R-HANH-1 (V-360): nơi học bài từ (mặc định region) là học viện — Lão Trúc ở Học Đường', () {
    expect(firstRegion, places['van-uyen']);
    expect(firstRegion, regionNames['van-uyen']);
  });

  test('R-HANH-1: chuỗi trong app/lib không còn tên vùng cũ (thế giới bộ 2, V-107)', () {
    const old = ['Trúc Lâm', 'Yên Vũ Lâu', 'Bồng Lai Đảo', 'Nhạn Môn Quan', 'Tử Cấm Thành', 'Đôn Hoàng Lộ', 'Thung Trúc', 'Chợ Đêm Đèn Hoa'];
    final bad = <String>[];
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>().where((f) => f.path.endsWith('.dart'))) {
      for (final line in f.readAsLinesSync()) {
        final code = line.trimLeft();
        if (code.startsWith('//')) continue; // comment, doc comment
        final cut = code.indexOf(' //');
        final text = cut < 0 ? code : code.substring(0, cut);
        for (final o in old) {
          if (text.contains(o)) bad.add('${f.path}: $o');
        }
      }
    }
    expect(bad, isEmpty);
    expect(places['rung-truc'], isNull); // V-360: 5 vùng đã bỏ khỏi bản đồ
    expect(places['truong-thanh'], isNull);
  });
}
