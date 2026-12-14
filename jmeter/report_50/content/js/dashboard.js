/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.16224489795918368, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.02, 500, 1500, "TG4 - POST /keranjang/tambah/{product}"], "isController": false}, {"data": [0.0020920502092050207, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)"], "isController": false}, {"data": [0.19874476987447698, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-1"], "isController": false}, {"data": [0.016129032258064516, 500, 1500, "TG1 - POST /login"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout"], "isController": false}, {"data": [0.0049504950495049506, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)"], "isController": false}, {"data": [0.21548117154811716, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-0"], "isController": false}, {"data": [0.24, 500, 1500, "TG4 - POST /login (Pelanggan)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout"], "isController": false}, {"data": [0.0196078431372549, 500, 1500, "TG3 - POST /login (Admin)"], "isController": false}, {"data": [0.26, 500, 1500, "TG4 - POST /login (Pelanggan)-1"], "isController": false}, {"data": [0.240625, 500, 1500, "TG1 - GET /login"], "isController": false}, {"data": [0.19607843137254902, 500, 1500, "TG3 - POST /login (Admin)-1"], "isController": false}, {"data": [0.2647058823529412, 500, 1500, "TG3 - POST /login (Admin)-0"], "isController": false}, {"data": [0.20833333333333334, 500, 1500, "TG4 - GET /checkout-1"], "isController": false}, {"data": [0.14583333333333334, 500, 1500, "TG4 - GET /checkout-0"], "isController": false}, {"data": [0.2079207920792079, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-0"], "isController": false}, {"data": [0.02, 500, 1500, "TG4 - GET /katalog"], "isController": false}, {"data": [0.15, 500, 1500, "TG4 - POST /checkout-1"], "isController": false}, {"data": [0.325, 500, 1500, "TG4 - POST /checkout-0"], "isController": false}, {"data": [0.012096774193548387, 500, 1500, "TG2 - POST /login (Admin)"], "isController": false}, {"data": [0.24, 500, 1500, "TG4 - GET /katalog-0"], "isController": false}, {"data": [0.18, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-0"], "isController": false}, {"data": [0.23306772908366533, 500, 1500, "TG2 - GET /login"], "isController": false}, {"data": [0.21287128712871287, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-1"], "isController": false}, {"data": [0.24, 500, 1500, "TG4 - GET /katalog-1"], "isController": false}, {"data": [0.24, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-1"], "isController": false}, {"data": [0.04, 500, 1500, "TG4 - POST /login (Pelanggan)"], "isController": false}, {"data": [0.2318548387096774, 500, 1500, "TG2 - POST /login (Admin)-1"], "isController": false}, {"data": [0.28431372549019607, 500, 1500, "TG3 - GET /login"], "isController": false}, {"data": [0.20362903225806453, 500, 1500, "TG2 - POST /login (Admin)-0"], "isController": false}, {"data": [0.1870967741935484, 500, 1500, "TG1 - POST /login-1"], "isController": false}, {"data": [0.28, 500, 1500, "TG4 - GET /login"], "isController": false}, {"data": [0.22258064516129034, 500, 1500, "TG1 - POST /login-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3430, 0, 0.0, 2061.4349854227366, 385, 7475, 1779.5, 3443.9, 3807.7999999999993, 5005.5300000000025, 28.31878864936716, 409.28309165008545, 55.20635098372702], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TG4 - POST /keranjang/tambah/{product}", 25, 0, 0.0, 3088.440000000001, 1356, 4857, 3197.0, 3996.4, 4605.299999999999, 4857.0, 0.2234517031488814, 4.566575968551407, 0.7548041417890438], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)", 239, 0, 0.0, 3215.4058577405867, 1223, 6099, 3165.0, 4002.0, 4835.0, 5501.2, 2.037805990638029, 42.19492228466615, 6.752855206530358], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-1", 239, 0, 0.0, 1611.52719665272, 495, 3865, 1589.0, 2150.0, 2482.0, 3140.7999999999997, 2.060398113744321, 37.330631058885146, 3.6781325702388856], "isController": false}, {"data": ["TG1 - POST /login", 155, 0, 0.0, 3302.838709677422, 1007, 6973, 3269.0, 4326.200000000001, 5122.799999999998, 6759.079999999999, 1.312624911080248, 27.30593925722367, 4.705460929825378], "isController": false}, {"data": ["TG4 - GET /checkout", 24, 0, 0.0, 3397.2083333333335, 1768, 6671, 3290.5, 4714.5, 6191.75, 6671.0, 0.22478224220286597, 4.600352978364709, 0.7246154116324811], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)", 101, 0, 0.0, 3261.6831683168316, 1214, 7475, 3162.0, 4050.4, 4789.3, 7470.920000000001, 0.8657489156709125, 17.78758929375032, 2.751120089446435], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-0", 239, 0, 0.0, 1603.5230125522999, 508, 3916, 1585.0, 2102.0, 2388.0, 3073.1999999999994, 2.0464606505861096, 5.296016332083194, 3.128282886258744], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-0", 25, 0, 0.0, 1602.6000000000004, 635, 2717, 1522.0, 2306.6000000000004, 2620.7, 2717.0, 0.23212627669452182, 0.6333601729340761, 0.3851120009285051], "isController": false}, {"data": ["TG4 - POST /checkout", 20, 0, 0.0, 2882.1999999999994, 1811, 3514, 3005.5, 3441.1, 3510.5, 3514.0, 0.23615260181129044, 4.826138181743042, 0.7910189689577405], "isController": false}, {"data": ["TG3 - POST /login (Admin)", 102, 0, 0.0, 3242.7745098039222, 981, 6160, 3181.0, 4252.7, 4737.849999999999, 6136.689999999999, 0.8602876059545398, 17.8761715620124, 3.0656147208282376], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-1", 25, 0, 0.0, 1515.5200000000002, 438, 2886, 1598.0, 2348.4, 2741.0999999999995, 2886.0, 0.23004370830457788, 4.157833347711065, 0.44301386013342536], "isController": false}, {"data": ["TG1 - GET /login", 160, 0, 0.0, 1595.5187499999997, 455, 4033, 1534.0, 2352.0000000000005, 2645.5999999999995, 3541.949999999989, 1.3408532855095663, 24.039770965498167, 0.15582181735902184], "isController": false}, {"data": ["TG3 - POST /login (Admin)-1", 102, 0, 0.0, 1663.4901960784323, 477, 3054, 1625.0, 2343.9, 2779.549999999999, 3052.62, 0.8645826269749779, 15.623278251508781, 1.6481106326710517], "isController": false}, {"data": ["TG3 - POST /login (Admin)-0", 102, 0, 0.0, 1578.8235294117642, 466, 3105, 1505.5, 2234.0, 2629.399999999999, 3104.73, 0.8730185901605669, 2.3649937198295046, 1.4467895971703928], "isController": false}, {"data": ["TG4 - GET /checkout-1", 24, 0, 0.0, 1663.5833333333333, 963, 4126, 1570.0, 1990.5, 3600.75, 4126.0, 0.23027104821300073, 4.153648956584313, 0.3741904533461262], "isController": false}, {"data": ["TG4 - GET /checkout-0", 24, 0, 0.0, 1733.375, 720, 2928, 1701.5, 2671.0, 2895.5, 2928.0, 0.2273265451101113, 0.5518884679138053, 0.36341167416528536], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-0", 101, 0, 0.0, 1657.1287128712866, 637, 4236, 1582.0, 2336.0, 2652.6, 4234.68, 0.8733171351739284, 2.1645301651088187, 1.3116814002905293], "isController": false}, {"data": ["TG4 - GET /katalog", 25, 0, 0.0, 3134.2400000000002, 1491, 6246, 3094.0, 4098.800000000001, 5725.499999999999, 6246.0, 0.22699002151865405, 4.645536993131282, 0.7066837779311221], "isController": false}, {"data": ["TG4 - POST /checkout-1", 20, 0, 0.0, 1546.4999999999998, 1014, 2028, 1545.5, 1986.1000000000004, 2026.5, 2028.0, 0.2405667753226602, 4.339364166977399, 0.38387315515354176], "isController": false}, {"data": ["TG4 - POST /checkout-0", 20, 0, 0.0, 1335.3999999999999, 725, 2034, 1355.0, 1854.2000000000003, 2025.6, 2034.0, 0.2419491422902906, 0.5802998959618688, 0.42435611284507996], "isController": false}, {"data": ["TG2 - POST /login (Admin)", 248, 0, 0.0, 3220.169354838711, 935, 6916, 3246.5, 4059.5, 4506.7, 6628.02, 2.0854180506386593, 43.33352078270448, 7.4313383464653], "isController": false}, {"data": ["TG4 - GET /katalog-0", 25, 0, 0.0, 1600.1199999999997, 664, 3328, 1504.0, 2284.6000000000013, 3139.8999999999996, 3328.0, 0.23024286016890616, 0.5589685062303718, 0.3426661317357549], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-0", 25, 0, 0.0, 1594.9599999999998, 614, 2645, 1562.0, 2258.4, 2546.2999999999997, 2645.0, 0.22458384613311533, 0.5386503184598939, 0.40025929608685107], "isController": false}, {"data": ["TG2 - GET /login", 251, 0, 0.0, 1600.3665338645408, 385, 4024, 1629.0, 2307.4000000000005, 2584.999999999999, 3599.4799999999996, 2.0917363912130407, 37.50213711550802, 0.2430826470257342], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-1", 101, 0, 0.0, 1604.2475247524753, 576, 3300, 1544.0, 2121.2, 2671.5999999999976, 3298.76, 0.8746860656447561, 15.803287988763316, 1.4657825084437517], "isController": false}, {"data": ["TG4 - GET /katalog-1", 25, 0, 0.0, 1533.8000000000002, 647, 2917, 1557.0, 2166.4, 2694.6999999999994, 2917.0, 0.2284481970868286, 4.1207682113191515, 0.3712283202660965], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-1", 25, 0, 0.0, 1493.0800000000002, 562, 2639, 1548.0, 2151.6000000000004, 2510.5999999999995, 2639.0, 0.22797530571488497, 4.11223815611293, 0.3637809077520723], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)", 25, 0, 0.0, 3118.84, 1227, 4709, 3136.0, 4550.0, 4682.9, 4709.0, 0.2287052538170907, 4.75766784392696, 0.8198725997383611], "isController": false}, {"data": ["TG2 - POST /login (Admin)-1", 248, 0, 0.0, 1570.5443548387088, 388, 4230, 1552.5, 2118.7999999999997, 2336.55, 2997.4099999999953, 2.0938872002701787, 37.83719604863222, 3.9914724755150286], "isController": false}, {"data": ["TG3 - GET /login", 102, 0, 0.0, 1495.637254901961, 432, 2857, 1486.5, 2264.9, 2555.95, 2857.0, 0.8805248618784531, 15.786675721900897, 0.10232661969095304], "isController": false}, {"data": ["TG2 - POST /login (Admin)-0", 248, 0, 0.0, 1649.302419354838, 479, 4170, 1611.5, 2240.9999999999995, 2622.95, 3623.319999999995, 2.0964537808022317, 5.67926053510292, 3.474298892599011], "isController": false}, {"data": ["TG1 - POST /login-1", 155, 0, 0.0, 1661.0903225806453, 470, 3420, 1657.0, 2351.4, 2856.9999999999995, 3329.8399999999997, 1.3181617171820252, 23.82449407571351, 2.5384911194169475], "isController": false}, {"data": ["TG4 - GET /login", 25, 0, 0.0, 1507.3600000000001, 447, 2624, 1521.0, 2183.8000000000006, 2529.2, 2624.0, 0.2320207148094182, 4.159832327330184, 0.026963344787422624], "isController": false}, {"data": ["TG1 - POST /login-0", 155, 0, 0.0, 1641.3290322580651, 475, 4158, 1597.0, 2331.6000000000004, 2885.999999999999, 3753.6799999999985, 1.3263507384778628, 3.6189687141671376, 2.200403507448957], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3430, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
