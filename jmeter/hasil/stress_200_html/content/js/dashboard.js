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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.038727959697732996, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.024390243902439025, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.06097560975609756, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.17073170731707318, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.0725, 500, 1500, "GET Login"], "isController": false}, {"data": [0.0, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.015, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.0, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.1276595744680851, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.05, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.18085106382978725, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.04081632653061224, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.056962025316455694, 500, 1500, "GET Report"], "isController": false}, {"data": [0.0, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.1130952380952381, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.014084507042253521, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1409, 0, 0.0, 27208.924769339963, 0, 121610, 10519.0, 63076.0, 76037.0, 105301.50000000016, 7.8021606835335096, 139.36481469176204, 7.840132796623308], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 41, 0, 0.0, 5851.560975609756, 1370, 31369, 4007.0, 8079.400000000001, 29777.999999999996, 31369.0, 0.4171626832717764, 13.266834517413999, 0.7646624575206292], "isController": false}, {"data": ["POST Checkout-0", 41, 0, 0.0, 3942.3902439024396, 673, 28246, 2061.0, 4128.400000000001, 27371.3, 28246.0, 0.43188353891692033, 0.6938281472196179, 0.4285094487691319], "isController": false}, {"data": ["POST Checkout-1", 41, 0, 0.0, 1908.8292682926829, 696, 3966, 1800.0, 3618.6000000000045, 3889.5, 3966.0, 0.4250466514617458, 12.834720188420071, 0.3573878583091437], "isController": false}, {"data": ["GET Login", 200, 0, 0.0, 42884.08500000002, 560, 64641, 61953.5, 63504.3, 63715.6, 64244.78, 2.1196095679175895, 36.48460766026898, 0.2566714711150206], "isController": false}, {"data": ["GET Katalog", 10, 0, 0.0, 2109.1, 1506, 2763, 2137.0, 2729.9, 2763.0, 2763.0, 0.09475170316186433, 2.6771982691232625, 0.07920650186187096], "isController": false}, {"data": ["POST Login-0", 200, 0, 0.0, 28515.550000000003, 1101, 55834, 31729.5, 50469.700000000004, 51922.95, 55517.080000000016, 1.342912777815081, 2.1384836836097496, 1.3534239554656549], "isController": false}, {"data": ["POST Login-1", 200, 0, 0.0, 5357.990000000002, 1509, 34992, 3621.5, 11019.2, 13616.249999999996, 33206.85000000001, 1.3224277127951491, 22.754764407436674, 1.108049782791248], "isController": false}, {"data": ["POST Tambah Keranjang-1", 47, 0, 0.0, 2043.4255319148938, 617, 3827, 1942.0, 3236.0, 3467.3999999999996, 3827.0, 0.44313285500127286, 12.58006370624063, 0.3877412481261137], "isController": false}, {"data": ["POST Login-2", 20, 0, 0.0, 3482.2, 1109, 24085, 2328.0, 3555.6000000000004, 23059.049999999985, 24085.0, 0.13953326124114834, 3.9425027579621164, 0.11664108556877245], "isController": false}, {"data": ["POST Tambah Keranjang-0", 47, 0, 0.0, 4122.702127659575, 854, 31237, 1764.0, 8267.800000000065, 29254.99999999999, 31237.0, 0.44410847585750735, 0.702630397807805, 0.4657934600302372], "isController": false}, {"data": ["GET Order Items", 140, 0, 0.0, 55928.207142857165, 34463, 119086, 46795.0, 80075.10000000002, 87690.9, 119045.0, 0.8121309155035792, 16.695737055938416, 0.7225110000232038], "isController": false}, {"data": ["Checkout", 49, 0, 0.0, 11200.12244897959, 0, 37937, 7385.0, 34130.0, 37776.0, 37937.0, 0.44646924829157175, 24.7156534738041, 1.508640019931663], "isController": true}, {"data": ["POST Login", 200, 0, 0.0, 34221.979999999996, 3239, 59777, 42677.0, 53902.3, 55113.5, 59366.76, 1.312852829197847, 28.390083448207957, 2.53290209194893], "isController": false}, {"data": ["GET Report", 79, 0, 0.0, 19769.746835443042, 795, 111183, 3082.0, 54169.0, 72914.0, 111183.0, 0.48856208139815344, 14.931346446561202, 0.41508692462538416], "isController": false}, {"data": ["POST Tambah Keranjang", 47, 0, 0.0, 6166.468085106383, 1551, 32584, 3740.0, 11519.600000000064, 31274.8, 32584.0, 0.43479467515287196, 13.031246675439652, 0.8364702246593337], "isController": false}, {"data": ["Laporan Bulanan", 84, 0, 0.0, 18947.32142857143, 0, 112440, 3314.5, 53878.5, 74802.75, 112440.0, 0.5156917636658317, 14.822355170807548, 0.4120570000552527], "isController": true}, {"data": ["Cari Order Items", 142, 0, 0.0, 56111.605633802836, 0, 121610, 46327.5, 81030.40000000004, 89699.09999999999, 121601.83, 0.8141688310943691, 16.501891097035163, 0.7141222815648095], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1409, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
