<?php
// Mia Valentina – venues, floor plans and tables.
// SOURCE: the owner's floor plans and capacity sheets (2026-12-01). Do not change
// table names, positions or capacities without the owner's new plan/sheet.
// Coordinates are in the pixel space of the original plan images
// (restaurant 1448x1086, bar 1671x941); x/y = table centre, w/h = size, rot = degrees.
// "seats" = capacity from the capacity sheet. "label" = text shown on the plan.
// "chairs" = chairs as DRAWN on the owner's plan (T/B/L/R = top/bottom/left/right of the unrotated table, O = around); may differ from "seats".
return [
  'restaurant' => [
    'name' => ['hu' => 'Mia Étterem', 'en' => 'Mia Restaurant'],
    'sub'  => ['hu' => 'Olasz konyha', 'en' => 'Italian kitchen'],
    'view' => [0, 0, 1448, 1086],
    'theme' => 'restaurant',
    'floorImage' => 'assets/floor-restaurant.jpg',   // owner's tile picture (2026-12-01)
    'tableScale' => 1.2,        // laptops: tables 1.2x around their centres
    'phoneTableScale' => 1.25,   // phones: tables drawn 1.2x on the taller plan (18/19 limit it)
    'walls' => [[55,95],[497,95],[605,95],[1262,95],[1405,410],[1405,688],[875,688],[875,1015],[322,1015],[322,405],[55,405]],
    'door'  => ['x1' => 497, 'x2' => 605, 'y' => 95],
    'labels' => [
      ['text' => ['hu' => 'BEJÁRAT', 'en' => 'ENTRANCE'], 'x' => 551, 'y' => 40, 'size' => 34, 'along' => true],
      ['text' => ['hu' => 'KONYHA', 'en' => 'KITCHEN'], 'x' => 182, 'y' => 578, 'size' => 40],
    ],
    'decor' => [],
    'tables' => [
      ['id'=>'1',  'seats'=>4, 'x'=>183,  'y'=>315, 'w'=>70,  'h'=>78,  'rot'=>0, 'chairs'=>'T1B1L1R1'],
      ['id'=>'3',  'seats'=>4, 'x'=>273,  'y'=>195, 'w'=>72,  'h'=>70,  'rot'=>0, 'chairs'=>'T1B1L1R1'],
      ['id'=>'5',  'seats'=>2, 'x'=>339,  'y'=>318, 'w'=>70,  'h'=>70,  'rot'=>0, 'chairs'=>'T1B1L1R1'],
      ['id'=>'10', 'seats'=>4, 'x'=>770,  'y'=>193, 'w'=>78,  'h'=>62,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'11', 'seats'=>4, 'x'=>963,  'y'=>181, 'w'=>82,  'h'=>62,  'rot'=>28, 'chairs'=>'L1R1'],
      ['id'=>'12', 'seats'=>2, 'x'=>1127, 'y'=>205, 'w'=>80,  'h'=>62,  'rot'=>30, 'chairs'=>'L1R1'],
      ['id'=>'13', 'seats'=>2, 'x'=>1262, 'y'=>333, 'w'=>80,  'h'=>62,  'rot'=>30, 'chairs'=>'L1R1'],
      ['id'=>'14', 'seats'=>6, 'x'=>1218, 'y'=>553, 'w'=>165, 'h'=>82,  'rot'=>0, 'chairs'=>'T3B3'],
      ['id'=>'15', 'seats'=>2, 'x'=>1092, 'y'=>428, 'w'=>72,  'h'=>66,  'rot'=>0, 'chairs'=>'T1B1L1R1'],
      ['id'=>'16', 'seats'=>2, 'x'=>857,  'y'=>295, 'w'=>78,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'18', 'seats'=>2, 'x'=>788,  'y'=>378, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'19', 'seats'=>4, 'x'=>926,  'y'=>378, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'21', 'seats'=>2, 'x'=>425,  'y'=>528, 'w'=>58,  'h'=>115, 'rot'=>0, 'chairs'=>'T1B1'],
      ['id'=>'22', 'seats'=>4, 'x'=>750,  'y'=>686, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'23', 'seats'=>7, 'x'=>728,  'y'=>530, 'w'=>132, 'h'=>132, 'rot'=>0, 'chairs'=>'O6', 'shape'=>'round'],
      ['id'=>'24', 'seats'=>2, 'x'=>588,  'y'=>686, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'25', 'seats'=>2, 'x'=>588,  'y'=>775, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'26', 'seats'=>4, 'x'=>750,  'y'=>775, 'w'=>74,  'h'=>60,  'rot'=>0, 'chairs'=>'L1R1'],
      ['id'=>'28', 'seats'=>4, 'x'=>645,  'y'=>880, 'w'=>86,  'h'=>66,  'rot'=>0, 'chairs'=>'T1B1L1R1'],
    ],
  ],
  'bar' => [
    'name' => ['hu' => 'Mia Bár', 'en' => 'Mia Bar'],
    'sub'  => ['hu' => 'Élő sportközvetítések', 'en' => 'Live sports'],
    'view' => [0, 0, 1671, 941],
    'theme' => 'bar',
    'floorImage' => 'assets/floor-bar.jpg',          // owner's checkerboard picture (2026-12-01)
    'tableScale' => 1.1,
    'phoneTableScale' => 1.5,
    'phoneChairScale' => 1.4,
    'room'  => [14, 14, 1643, 913],
    'labels' => [],
    // Not bookable (not on the capacity sheet): the long counter with 10 stools and the bar.
    'decor' => [
      ['type' => 'counter', 'x' => 442, 'y' => 158, 'w' => 740, 'h' => 60, 'stools' => 10],
      ['type' => 'bar', 'x' => 325, 'y' => 790, 'w' => 853, 'h' => 125, 'text' => ['hu' => 'Bár', 'en' => 'Bar']],
    ],
    'tables' => [
      ['id'=>'F7',  'seats'=>2, 'x'=>218,  'y'=>148, 'w'=>152, 'h'=>118, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
      ['id'=>'F5',  'seats'=>4, 'x'=>218,  'y'=>338, 'w'=>152, 'h'=>112, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
      ['id'=>'F4',  'seats'=>4, 'x'=>218,  'y'=>522, 'w'=>152, 'h'=>112, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
      ['id'=>'F2',  'seats'=>4, 'x'=>218,  'y'=>717, 'w'=>150, 'h'=>112, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
      // The plan prints "F1" and "F4" on the two long middle tables; the capacity
      // sheet calls them F01 and F04 (the left column already has an F4).
      ['id'=>'F01', 'seats'=>5, 'x'=>636,  'y'=>382, 'w'=>232, 'h'=>108, 'rot'=>0, 'chairs'=>'T3B3L1R1'],
      ['id'=>'F04', 'seats'=>5, 'x'=>1043, 'y'=>382, 'w'=>224, 'h'=>108, 'rot'=>0, 'chairs'=>'T3B3L1R1'],
      ['id'=>'S1',  'seats'=>2, 'x'=>860,  'y'=>530, 'w'=>130, 'h'=>96,  'rot'=>0, 'chairs'=>'T2L1R1'],
      ['id'=>'S2',  'seats'=>4, 'x'=>860,  'y'=>662, 'w'=>130, 'h'=>94,  'rot'=>0, 'chairs'=>'T2B2L1R1'],
      ['id'=>'S3',  'seats'=>4, 'x'=>1124, 'y'=>584, 'w'=>146, 'h'=>102, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
      ['id'=>'HT1', 'seats'=>7, 'x'=>1467, 'y'=>167, 'w'=>140, 'h'=>170, 'rot'=>0, 'chairs'=>'T2L3R3'],
      ['id'=>'HT2', 'seats'=>7, 'x'=>1467, 'y'=>364, 'w'=>140, 'h'=>176, 'rot'=>0, 'chairs'=>'L3R3'],
      ['id'=>'HT3', 'seats'=>7, 'x'=>1467, 'y'=>562, 'w'=>140, 'h'=>172, 'rot'=>0, 'chairs'=>'L3R3'],
      ['id'=>'S4',  'seats'=>3, 'x'=>1478, 'y'=>759, 'w'=>146, 'h'=>112, 'rot'=>0, 'chairs'=>'T2B2L1R1'],
    ],
  ],
];
