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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.08768821966341896, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.125, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.13636363636363635, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.2, 500, 1500, "GET Login"], "isController": false}, {"data": [0.1875, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.1, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.09, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.16304347826086957, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.15, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.17391304347826086, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.02127659574468085, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.125, 500, 1500, "GET Report"], "isController": false}, {"data": [0.0, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.17010309278350516, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.009708737864077669, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 965, 0, 0.0, 16750.051813471513, 0, 101650, 3444.0, 55277.4, 59824.799999999996, 91497.94000000005, 6.514064303602649, 126.00319464437598, 6.719415276240204], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 44, 0, 0.0, 4938.15909090909, 2271, 27313, 4287.0, 5645.0, 14229.25, 27313.0, 0.41381775090052386, 13.384647493698685, 0.7585311703518391], "isController": false}, {"data": ["POST Checkout-0", 44, 0, 0.0, 2377.386363636364, 1042, 14401, 2299.0, 2792.5, 2848.5, 14401.0, 0.422873618452667, 0.6793327276549735, 0.41956991830850554], "isController": false}, {"data": ["POST Checkout-1", 44, 0, 0.0, 2560.318181818181, 1010, 25167, 2111.5, 2918.0, 3596.25, 25167.0, 0.42405551272166536, 13.034549380782575, 0.3565544887239784], "isController": false}, {"data": ["GET Login", 100, 0, 0.0, 21261.28, 410, 61111, 2368.5, 59119.3, 59966.549999999996, 61109.7, 1.1337482852057186, 19.51508522952734, 0.13728983141162998], "isController": false}, {"data": ["GET Katalog", 8, 0, 0.0, 3035.375, 738, 12427, 1919.5, 12427.0, 12427.0, 12427.0, 0.08190595149120022, 2.3142530593152664, 0.0684682563246752], "isController": false}, {"data": ["POST Login-0", 100, 0, 0.0, 8051.559999999999, 1008, 33846, 3296.5, 32872.200000000004, 33361.1, 33843.409999999996, 0.8324523212932979, 1.3252575919651703, 0.8388826902986006], "isController": false}, {"data": ["POST Login-1", 100, 0, 0.0, 5052.91, 705, 32018, 2846.0, 9663.7, 19763.299999999952, 31975.42999999998, 0.8139676854828863, 14.005816371433804, 0.682015892719059], "isController": false}, {"data": ["POST Tambah Keranjang-1", 46, 0, 0.0, 2823.847826086957, 997, 25433, 2108.5, 2679.1000000000013, 14765.699999999973, 25433.0, 0.414993910415445, 11.781319776489694, 0.3631196716135144], "isController": false}, {"data": ["POST Login-2", 10, 0, 0.0, 3380.6, 771, 17537, 2161.0, 16039.900000000005, 17537.0, 17537.0, 0.082904990880451, 2.34247889808904, 0.06930339081412701], "isController": false}, {"data": ["POST Tambah Keranjang-0", 46, 0, 0.0, 2432.54347826087, 785, 18348, 1777.0, 2682.9, 12025.49999999998, 18348.0, 0.419421016640073, 0.6635549635286072, 0.43990055846820153], "isController": false}, {"data": ["GET Order Items", 102, 0, 0.0, 55532.54901960786, 28628, 101650, 50587.0, 90202.2, 97781.25, 101646.31, 0.723753299463571, 14.830172696318083, 0.6438859920032357], "isController": false}, {"data": ["Checkout", 47, 0, 0.0, 10247.36170212766, 0, 31939, 8093.0, 23000.200000000008, 28019.19999999998, 31939.0, 0.41135695280773, 24.522346269014317, 1.4804337408976334], "isController": true}, {"data": ["POST Login", 100, 0, 0.0, 13443.09, 1938, 38590, 7741.0, 35951.9, 37321.5, 38578.979999999996, 0.8072849392921726, 17.457000724538233, 1.5574213578330858], "isController": false}, {"data": ["GET Report", 92, 0, 0.0, 14346.652173913042, 974, 99794, 2089.0, 53806.600000000006, 69954.74999999997, 99794.0, 0.6609337844924819, 20.199094235597748, 0.5615355395590422], "isController": false}, {"data": ["POST Tambah Keranjang", 46, 0, 0.0, 5256.86956521739, 1783, 28153, 3735.5, 9458.800000000056, 21910.499999999996, 28153.0, 0.41038085127262675, 12.29961175518106, 0.7895022236397213], "isController": false}, {"data": ["Laporan Bulanan", 97, 0, 0.0, 13836.257731958762, 0, 101205, 1981.0, 53322.600000000006, 70643.39999999998, 101205.0, 0.6881970655844709, 19.948160458555638, 0.5545595716150636], "isController": true}, {"data": ["Cari Order Items", 103, 0, 0.0, 56064.08737864078, 0, 101650, 49873.0, 90119.6, 97774.0, 101645.08, 0.7224419942204641, 14.65958181436397, 0.6364793972519148], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 965, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
