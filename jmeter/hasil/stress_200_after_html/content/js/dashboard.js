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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.08308258107656302, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.05172413793103448, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.13793103448275862, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.0625, 500, 1500, "GET Login"], "isController": false}, {"data": [0.0, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.0325, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.0425, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.11764705882352941, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.15, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.1045510455104551, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.07352941176470588, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.05442176870748299, 500, 1500, "GET Report"], "isController": false}, {"data": [0.0, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.125, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.060810810810810814, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2069, 0, 0.0, 13953.646205896572, 0, 65858, 3499.0, 51504.0, 56320.0, 59281.600000000006, 13.757106286778152, 259.80308494921707, 13.04680876816051], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 29, 0, 0.0, 8535.655172413795, 1682, 35326, 4766.0, 29359.0, 33350.5, 35326.0, 0.29581875490906123, 9.163009841073924, 0.5422380888323319], "isController": false}, {"data": ["POST Checkout-0", 29, 0, 0.0, 5443.103448275861, 569, 30765, 2734.0, 26420.0, 28773.0, 30765.0, 0.3053402964959569, 0.490543334631907, 0.3029548254295822], "isController": false}, {"data": ["POST Checkout-1", 29, 0, 0.0, 3092.0, 462, 25993, 2128.0, 4562.0, 15291.5, 25993.0, 0.3097926525728814, 9.098156199591928, 0.26047995494653403], "isController": false}, {"data": ["GET Login", 200, 0, 0.0, 39724.850000000006, 587, 62447, 55607.5, 58666.5, 59666.4, 61967.84, 2.298190175237001, 39.558496121804076, 0.27829646653260554], "isController": false}, {"data": ["GET Katalog", 8, 0, 0.0, 8839.875, 2233, 45852, 3810.0, 45852.0, 45852.0, 45852.0, 0.06920654693934046, 1.9554313216936572, 0.05785234783210492], "isController": false}, {"data": ["POST Login-0", 200, 0, 0.0, 11973.600000000004, 939, 49573, 3979.5, 45408.8, 46829.7, 49337.89, 1.5078521400191498, 2.4004888268156424, 1.519477621118223], "isController": false}, {"data": ["POST Login-1", 200, 0, 0.0, 19733.329999999994, 666, 55019, 5082.0, 52869.0, 54026.8, 54658.69, 1.499396492911603, 25.8042695432276, 1.2563302645685113], "isController": false}, {"data": ["POST Tambah Keranjang-1", 34, 0, 0.0, 2829.1470588235297, 904, 5390, 2590.5, 5064.0, 5312.75, 5390.0, 0.329642628609102, 9.35830578231952, 0.28843730003296425], "isController": false}, {"data": ["POST Login-2", 20, 0, 0.0, 8291.3, 492, 48612, 3175.0, 43285.600000000035, 48429.799999999996, 48612.0, 0.15187989338031485, 4.291370837067047, 0.12696209837260694], "isController": false}, {"data": ["GET Order Items", 813, 0, 0.0, 4664.3013530135295, 368, 46468, 2189.0, 5025.8, 26423.4, 45438.68000000001, 6.363892541799737, 130.32864547864222, 5.6616270562300395], "isController": false}, {"data": ["POST Tambah Keranjang-0", 34, 0, 0.0, 3863.735294117646, 1001, 27218, 2151.0, 4794.0, 26306.0, 27218.0, 0.331619963521804, 0.5246521952753909, 0.3478123445531421], "isController": false}, {"data": ["Checkout", 34, 0, 0.0, 14507.735294117647, 4722, 40832, 9579.5, 39035.5, 39746.75, 40832.0, 0.3063366639937291, 17.27470951513213, 1.0682804855661372], "isController": true}, {"data": ["POST Login", 200, 0, 0.0, 32536.65, 1807, 61726, 47316.0, 56001.3, 58459.799999999996, 60612.6, 1.4872099940511598, 32.16428558149911, 2.869117096873141], "isController": false}, {"data": ["GET Report", 147, 0, 0.0, 9599.115646258508, 498, 62979, 2549.0, 33313.000000000044, 48068.19999999998, 58689.72000000009, 1.0940756177433761, 33.43006893792795, 0.9295369017936885], "isController": false}, {"data": ["POST Tambah Keranjang", 34, 0, 0.0, 6693.117647058823, 1906, 31298, 4887.0, 10067.5, 29171.75, 31298.0, 0.31965101630220183, 9.58036769855969, 0.6149536153470094], "isController": false}, {"data": ["Cari Order Items", 832, 0, 0.0, 4681.794471153841, 0, 49200, 2172.0, 5410.300000000003, 26394.999999999996, 47397.479999999996, 6.419951233062749, 128.47422078758217, 5.581068703412914], "isController": true}, {"data": ["Laporan Bulanan", 148, 0, 0.0, 9770.250000000002, 0, 65858, 2519.5, 33047.999999999985, 48512.24999999998, 60989.35999999991, 1.0840584805601945, 32.90017918094987, 0.914803097806979], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2069, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
