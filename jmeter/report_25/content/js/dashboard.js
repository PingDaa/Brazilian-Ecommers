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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6359649122807017, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.47058823529411764, 500, 1500, "TG4 - POST /keranjang/tambah/{product}"], "isController": false}, {"data": [0.5044052863436124, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)"], "isController": false}, {"data": [0.6828193832599119, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-1"], "isController": false}, {"data": [0.5036764705882353, 500, 1500, "TG1 - POST /login"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - GET /checkout"], "isController": false}, {"data": [0.5, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)"], "isController": false}, {"data": [0.724669603524229, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-0"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "TG4 - POST /login (Pelanggan)-0"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - POST /checkout"], "isController": false}, {"data": [0.5053191489361702, 500, 1500, "TG3 - POST /login (Admin)"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "TG4 - POST /login (Pelanggan)-1"], "isController": false}, {"data": [0.6870503597122302, 500, 1500, "TG1 - GET /login"], "isController": false}, {"data": [0.723404255319149, 500, 1500, "TG3 - POST /login (Admin)-1"], "isController": false}, {"data": [0.6861702127659575, 500, 1500, "TG3 - POST /login (Admin)-0"], "isController": false}, {"data": [0.6470588235294118, 500, 1500, "TG4 - GET /checkout-1"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "TG4 - GET /checkout-0"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - GET /katalog"], "isController": false}, {"data": [0.7444444444444445, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-0"], "isController": false}, {"data": [0.6875, 500, 1500, "TG4 - POST /checkout-1"], "isController": false}, {"data": [0.71875, 500, 1500, "TG4 - POST /checkout-0"], "isController": false}, {"data": [0.48060344827586204, 500, 1500, "TG2 - POST /login (Admin)"], "isController": false}, {"data": [0.7941176470588235, 500, 1500, "TG4 - GET /katalog-0"], "isController": false}, {"data": [0.6176470588235294, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-0"], "isController": false}, {"data": [0.6808510638297872, 500, 1500, "TG2 - GET /login"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "TG4 - GET /katalog-1"], "isController": false}, {"data": [0.7, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-1"], "isController": false}, {"data": [0.6470588235294118, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-1"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - POST /login (Pelanggan)"], "isController": false}, {"data": [0.6896551724137931, 500, 1500, "TG2 - POST /login (Admin)-1"], "isController": false}, {"data": [0.6702127659574468, 500, 1500, "TG3 - GET /login"], "isController": false}, {"data": [0.6637931034482759, 500, 1500, "TG2 - POST /login (Admin)-0"], "isController": false}, {"data": [0.7022058823529411, 500, 1500, "TG1 - POST /login-1"], "isController": false}, {"data": [0.6388888888888888, 500, 1500, "TG4 - GET /login"], "isController": false}, {"data": [0.6433823529411765, 500, 1500, "TG1 - POST /login-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3078, 0, 0.0, 689.8784925276141, 204, 1804, 574.0, 1149.1, 1262.0, 1474.2600000000002, 25.817599248454552, 373.323049342188, 50.309306089111814], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TG4 - POST /keranjang/tambah/{product}", 17, 0, 0.0, 1113.4705882352941, 619, 1593, 1113.0, 1402.6, 1593.0, 1593.0, 0.15414328071304867, 3.150152769025361, 0.5206851640492532], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)", 227, 0, 0.0, 1067.229074889867, 436, 1703, 1063.0, 1327.0, 1456.6, 1527.92, 1.9936939548037487, 41.281536058304575, 6.606658578263467], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-1", 227, 0, 0.0, 537.5991189427315, 225, 1088, 531.0, 699.2, 739.6, 889.1999999999999, 2.0013224597751815, 36.260288668172805, 3.5726732973330395], "isController": false}, {"data": ["TG1 - POST /login", 136, 0, 0.0, 1083.8308823529417, 480, 1603, 1086.0, 1353.6, 1446.45, 1550.0899999999992, 1.1674220574096965, 24.28541169063745, 4.185003200217175], "isController": false}, {"data": ["TG4 - GET /checkout", 17, 0, 0.0, 1082.1176470588234, 478, 1549, 1061.0, 1457.0, 1549.0, 1549.0, 0.15443734840157344, 3.160687021925561, 0.49784930378280656], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)", 90, 0, 0.0, 1057.7555555555555, 457, 1700, 1038.0, 1292.1000000000001, 1448.7500000000002, 1700.0, 0.7901529384909836, 16.23440202432793, 2.5108961541500587], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-0", 227, 0, 0.0, 529.2246696035239, 204, 835, 511.0, 706.8000000000001, 764.8, 825.8, 2.0027703519405695, 5.182950617814951, 3.061477729656882], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-0", 18, 0, 0.0, 526.9999999999999, 260, 738, 486.0, 715.5, 738.0, 738.0, 0.1565380735381083, 0.4271165795561276, 0.2596823282646885], "isController": false}, {"data": ["TG4 - POST /checkout", 16, 0, 0.0, 1080.0625, 494, 1762, 1119.5, 1476.4000000000003, 1762.0, 1762.0, 0.15533829768643023, 3.174574761410083, 0.5203226182270074], "isController": false}, {"data": ["TG3 - POST /login (Admin)", 94, 0, 0.0, 1077.840425531915, 487, 1681, 1067.5, 1334.5, 1454.5, 1681.0, 0.8059814109819254, 16.747727014524813, 2.8720958678447714], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-1", 18, 0, 0.0, 530.6111111111111, 255, 704, 517.5, 698.6, 704.0, 704.0, 0.15617137205226536, 2.822633176764303, 0.30075190008502667], "isController": false}, {"data": ["TG1 - GET /login", 139, 0, 0.0, 536.5611510791359, 227, 954, 518.0, 702.0, 754.0, 930.3999999999996, 1.17521728837634, 21.07013105205198, 0.13657310284842233], "isController": false}, {"data": ["TG3 - POST /login (Admin)-1", 94, 0, 0.0, 532.3404255319148, 237, 1020, 516.5, 688.5, 728.25, 1020.0, 0.8091450607719588, 14.621504105980787, 1.5424327720965465], "isController": false}, {"data": ["TG3 - POST /login (Admin)-0", 94, 0, 0.0, 545.0851063829784, 242, 1012, 530.0, 691.0, 738.75, 1012.0, 0.8093261928951493, 2.1924520108311953, 1.34123686459284], "isController": false}, {"data": ["TG4 - GET /checkout-1", 17, 0, 0.0, 531.8823529411765, 253, 799, 526.0, 667.7999999999998, 799.0, 799.0, 0.15507694553150342, 2.7972912704222654, 0.25200003648869307], "isController": false}, {"data": ["TG4 - GET /checkout-0", 17, 0, 0.0, 549.8823529411765, 225, 913, 518.0, 782.5999999999999, 913.0, 913.0, 0.1552483059670143, 0.37690164905663825, 0.24818503600390862], "isController": false}, {"data": ["TG4 - GET /katalog", 17, 0, 0.0, 1039.8823529411766, 489, 1697, 1011.0, 1455.3999999999999, 1697.0, 1697.0, 0.15500907258983687, 3.1723878264308705, 0.48258683927382806], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-0", 90, 0, 0.0, 525.6111111111111, 211, 1118, 501.5, 637.0000000000002, 775.5500000000001, 1118.0, 0.7951794454948667, 1.9708646803378629, 1.194322253096782], "isController": false}, {"data": ["TG4 - POST /checkout-1", 16, 0, 0.0, 530.8124999999999, 259, 774, 524.5, 689.3000000000001, 774.0, 774.0, 0.15616459748574998, 2.8169104298430545, 0.24919233622237838], "isController": false}, {"data": ["TG4 - POST /checkout-0", 16, 0, 0.0, 548.8125, 234, 987, 559.0, 788.9000000000002, 987.0, 987.0, 0.15610974515084106, 0.3744194668852203, 0.27380185770596727], "isController": false}, {"data": ["TG2 - POST /login (Admin)", 232, 0, 0.0, 1088.7241379310337, 471, 1804, 1086.5, 1389.6000000000001, 1505.05, 1730.7099999999987, 1.9815510761872226, 41.175238085070035, 7.061210817389819], "isController": false}, {"data": ["TG4 - GET /katalog-0", 17, 0, 0.0, 522.5294117647057, 234, 1186, 484.0, 833.1999999999997, 1186.0, 1186.0, 0.15572471534438062, 0.37805824447864284, 0.23176217400862897], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-0", 17, 0, 0.0, 545.6470588235294, 297, 730, 546.0, 717.2, 730.0, 730.0, 0.15482131798477286, 0.3713292548541037, 0.2759266653537212], "isController": false}, {"data": ["TG2 - GET /login", 235, 0, 0.0, 544.4510638297872, 230, 1040, 529.0, 718.4, 773.4, 949.3199999999978, 1.9855687175760854, 35.59868758396421, 0.2307448021401896], "isController": false}, {"data": ["TG4 - GET /katalog-1", 17, 0, 0.0, 516.8235294117648, 254, 757, 509.0, 671.4, 757.0, 757.0, 0.15568478410183617, 2.8082555147900545, 0.2529877741654838], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-1", 90, 0, 0.0, 531.6777777777778, 246, 884, 516.5, 682.1000000000001, 744.1, 884.0, 0.7931751683293968, 14.330599403576338, 1.329188075051997], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-1", 17, 0, 0.0, 567.2941176470588, 322, 879, 531.0, 815.0, 879.0, 879.0, 0.15477057538237435, 2.7917649393435906, 0.24696789079570283], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)", 18, 0, 0.0, 1058.2222222222224, 515, 1443, 1018.0, 1414.2, 1443.0, 1443.0, 0.1555935895441108, 3.2367299062764725, 0.5577547331786041], "isController": false}, {"data": ["TG2 - POST /login (Admin)-1", 232, 0, 0.0, 543.2672413793103, 220, 1115, 531.5, 719.7, 777.9999999999999, 983.2399999999991, 1.9899814725862897, 35.959587078844436, 3.7934021821176147], "isController": false}, {"data": ["TG3 - GET /login", 94, 0, 0.0, 540.2553191489362, 224, 972, 543.5, 697.5, 777.0, 972.0, 0.8090754161574082, 14.505679262923689, 0.09402341261985506], "isController": false}, {"data": ["TG2 - POST /login (Admin)-0", 232, 0, 0.0, 545.0991379310345, 221, 1132, 530.0, 729.1000000000003, 789.7, 1028.1699999999994, 1.9895548371051979, 5.389672966923651, 3.2971431236010944], "isController": false}, {"data": ["TG1 - POST /login-1", 136, 0, 0.0, 536.5735294117645, 237, 887, 526.0, 727.2, 772.3, 871.4599999999998, 1.1719288570246793, 21.181538633259514, 2.2568786191920585], "isController": false}, {"data": ["TG4 - GET /login", 18, 0, 0.0, 571.8333333333333, 274, 773, 591.0, 734.3000000000001, 773.0, 773.0, 0.15764996452875799, 2.82646064334323, 0.018320650174728708], "isController": false}, {"data": ["TG1 - POST /login-0", 136, 0, 0.0, 546.9117647058825, 243, 914, 531.0, 696.6, 767.45, 912.89, 1.1721914809260314, 3.1983427711985657, 1.944716371140818], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3078, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
