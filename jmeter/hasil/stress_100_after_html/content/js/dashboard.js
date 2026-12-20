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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.11040856031128404, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.13636363636363635, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.1590909090909091, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.175, 500, 1500, "GET Login"], "isController": false}, {"data": [0.25, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.05, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.095, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.07692307692307693, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.25, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.11656118143459916, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.125, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.018867924528301886, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.08415841584158416, 500, 1500, "GET Report"], "isController": false}, {"data": [0.019230769230769232, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.13659793814432988, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.08866995073891626, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1958, 0, 0.0, 5538.33707865169, 0, 48296, 2435.5, 13526.000000000011, 31691.8, 45797.56000000001, 14.891772257799547, 301.4105542964056, 14.151748492664396], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 44, 0, 0.0, 5355.363636363636, 1622, 17338, 4794.5, 9436.0, 17001.0, 17338.0, 0.4247637251778698, 13.154656155574541, 0.7785952267176383], "isController": false}, {"data": ["POST Checkout-0", 44, 0, 0.0, 2882.75, 693, 16283, 2301.5, 4592.5, 13521.0, 16283.0, 0.43283655501450985, 0.695347468152083, 0.429455019428459], "isController": false}, {"data": ["POST Checkout-1", 44, 0, 0.0, 2472.2954545454545, 678, 15145, 2194.0, 4168.0, 4544.25, 15145.0, 0.43499322794633766, 12.772645058501647, 0.36575114185722335], "isController": false}, {"data": ["GET Login", 100, 0, 0.0, 17880.320000000007, 586, 48296, 2893.5, 46828.7, 47619.05, 48294.15, 1.3046825055122837, 22.457357267733894, 0.15798889715187808], "isController": false}, {"data": ["GET Katalog", 10, 0, 0.0, 1987.8999999999999, 1017, 3458, 1704.5, 3417.3, 3458.0, 3458.0, 0.1314440442703541, 3.713936067259917, 0.10987900575724914], "isController": false}, {"data": ["POST Login-0", 100, 0, 0.0, 3510.89, 1073, 7569, 3733.0, 5814.900000000001, 6313.7, 7565.099999999998, 1.1945861356333098, 1.9015384776194288, 1.2038488445365603], "isController": false}, {"data": ["POST Login-1", 100, 0, 0.0, 3905.08, 729, 14271, 3205.0, 8501.400000000009, 10485.849999999993, 14264.269999999997, 1.0855052484178762, 18.676626629614752, 0.9095346710376344], "isController": false}, {"data": ["POST Tambah Keranjang-1", 52, 0, 0.0, 3657.9038461538466, 597, 33772, 1998.0, 4319.900000000001, 20183.14999999989, 33772.0, 0.4828405883226861, 13.707556672833718, 0.4224855147823503], "isController": false}, {"data": ["POST Login-2", 10, 0, 0.0, 1660.5, 745, 3389, 1377.0, 3308.1000000000004, 3389.0, 3389.0, 0.13430029546065, 3.794639109924792, 0.11226665323663713], "isController": false}, {"data": ["GET Order Items", 948, 0, 0.0, 3610.126582278478, 456, 36420, 2210.5, 4549.4, 14363.39999999999, 34178.24, 8.43251320915835, 172.74175546434418, 7.501972200725837], "isController": false}, {"data": ["POST Tambah Keranjang-0", 52, 0, 0.0, 3195.903846153846, 415, 35817, 2055.0, 4213.700000000002, 14504.949999999992, 35817.0, 0.4834735716610106, 0.7648975378875923, 0.5070806796522709], "isController": false}, {"data": ["Checkout", 53, 0, 0.0, 11518.962264150943, 0, 39420, 8353.0, 21853.8, 36447.799999999996, 39420.0, 0.4772195209796506, 26.302619712880425, 1.626971062938952], "isController": true}, {"data": ["POST Login", 100, 0, 0.0, 7582.689999999999, 2412, 17779, 7048.5, 13445.000000000002, 15606.349999999986, 17776.1, 1.0729728859751715, 23.200628661519975, 2.070020366366592], "isController": false}, {"data": ["GET Report", 202, 0, 0.0, 6020.148514851487, 471, 43347, 2486.0, 18840.500000000044, 30155.349999999995, 42443.64, 1.6447904113604535, 50.34956885320653, 1.3974293534019477], "isController": false}, {"data": ["POST Tambah Keranjang", 52, 0, 0.0, 6854.2307692307695, 1012, 37576, 4127.5, 15880.900000000001, 34804.6, 37576.0, 0.4778138180080677, 14.320792969934486, 0.9192316615975522], "isController": false}, {"data": ["Cari Order Items", 970, 0, 0.0, 3628.1247422680412, 0, 38843, 2207.5, 4637.099999999999, 14253.949999999999, 35963.15999999998, 8.480355300659195, 169.7817281811168, 7.373421681296008], "isController": true}, {"data": ["Laporan Bulanan", 203, 0, 0.0, 6194.541871921183, 0, 44753, 2480.0, 19567.399999999994, 30298.399999999987, 44293.68, 1.6360280784326369, 49.83463423086532, 1.3831375774695562], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1958, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
