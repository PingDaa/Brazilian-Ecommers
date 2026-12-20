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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.2937608318890815, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.09615384615384616, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.5, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.5, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.5, 500, 1500, "GET Login"], "isController": false}, {"data": [0.5, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.42, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.38, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.0, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.4367816091954023, 500, 1500, "GET Report"], "isController": false}, {"data": [0.09615384615384616, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.4444444444444444, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.0, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 429, 0, 0.0, 6868.116550116552, 0, 42352, 1105.0, 31906.0, 34697.0, 38837.9, 3.5622649029718754, 75.60172091803054, 3.699494035385995], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 26, 0, 0.0, 1881.5384615384617, 1177, 2425, 1973.5, 2261.7000000000003, 2389.6499999999996, 2425.0, 0.24696986967589954, 7.639851141285764, 0.4526977005680307], "isController": false}, {"data": ["POST Checkout-0", 26, 0, 0.0, 932.7692307692308, 571, 1239, 986.0, 1169.1, 1218.6999999999998, 1239.0, 0.24910895642509484, 0.4001986284635726, 0.2471627927030238], "isController": false}, {"data": ["POST Checkout-1", 26, 0, 0.0, 948.2692307692306, 557, 1229, 980.0, 1179.7, 1213.95, 1229.0, 0.24866581227643986, 7.2928273063754085, 0.2090832659863425], "isController": false}, {"data": ["GET Login", 25, 0, 0.0, 784.68, 514, 1256, 721.0, 1151.6000000000004, 1248.8, 1256.0, 0.8235332872154693, 14.175388398886584, 0.09972473399874823], "isController": false}, {"data": ["GET Katalog", 2, 0, 0.0, 651.5, 575, 728, 651.5, 728.0, 728.0, 728.0, 0.13368090368290889, 3.7771382678296903, 0.11174888042243165], "isController": false}, {"data": ["POST Login-0", 25, 0, 0.0, 1250.4, 933, 1990, 1100.0, 1786.6000000000001, 1936.8999999999999, 1990.0, 0.8172338269425647, 1.3008702518714654, 0.8234588502337289], "isController": false}, {"data": ["POST Login-1", 25, 0, 0.0, 1471.9599999999998, 609, 4503, 1054.0, 3511.6000000000035, 4501.5, 4503.0, 0.8114511993248726, 14.243979792836509, 0.6799073525593171], "isController": false}, {"data": ["POST Tambah Keranjang-1", 26, 0, 0.0, 834.3076923076924, 507, 1053, 865.5, 1032.6, 1048.8, 1053.0, 0.24830247060958255, 7.049079952798656, 0.21726466178338474], "isController": false}, {"data": ["POST Login-2", 2, 0, 0.0, 680.5, 566, 795, 680.5, 795.0, 795.0, 795.0, 0.12769761205465457, 3.6080810640403524, 0.1067472225769378], "isController": false}, {"data": ["POST Tambah Keranjang-0", 26, 0, 0.0, 857.5000000000001, 514, 1121, 861.5, 1067.1, 1103.85, 1121.0, 0.2494555153655003, 0.39464642079307666, 0.26163596045170634], "isController": false}, {"data": ["GET Order Items", 57, 0, 0.0, 29557.684210526313, 14326, 40452, 31906.0, 36722.8, 38761.7, 40452.0, 0.504116955133591, 10.385761059065702, 0.44848686145185684], "isController": false}, {"data": ["Checkout", 26, 0, 0.0, 3917.8076923076924, 2613, 8620, 3750.0, 5316.000000000003, 8406.849999999999, 8620.0, 0.2356630743154441, 14.353168237942661, 0.8853475067299936], "isController": true}, {"data": ["POST Login", 25, 0, 0.0, 2778.0, 1660, 5924, 2531.0, 4879.400000000003, 5917.7, 5924.0, 0.7836499279042067, 16.774730767271645, 1.4986386531408689], "isController": false}, {"data": ["GET Report", 87, 0, 0.0, 3639.9310344827604, 491, 39951, 932.0, 16599.800000000003, 21663.799999999996, 39951.0, 0.7836002377821412, 23.932545220263723, 0.6657541082719364], "isController": false}, {"data": ["POST Tambah Keranjang", 26, 0, 0.0, 1692.269230769231, 1080, 2151, 1747.5, 2032.6000000000001, 2141.9, 2151.0, 0.24708956996911383, 7.405550234616299, 0.47535786410073655], "isController": false}, {"data": ["Laporan Bulanan", 90, 0, 0.0, 3558.7666666666682, 0, 39951, 932.5, 16069.200000000013, 21515.600000000002, 39951.0, 0.7970315004560792, 23.5313345462234, 0.6545932537925416], "isController": true}, {"data": ["Cari Order Items", 57, 0, 0.0, 30205.070175438595, 14326, 42352, 32700.0, 37175.6, 38761.7, 42352.0, 0.49530761209593327, 10.204271960266771, 0.44064964318300315], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 429, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
