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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5127378265075782, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.49162011173184356, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.5335195530726257, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.5391061452513967, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.5, 500, 1500, "GET Login"], "isController": false}, {"data": [0.5, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.4, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.35, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.5303867403314917, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.5294117647058824, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.5359116022099447, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0027624309392265192, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.5060459492140266, 500, 1500, "GET Report"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.5305766793409379, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.5072289156626506, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 5156, 0, 0.0, 687.4113653995347, 0, 16365, 599.0, 721.0, 1220.449999999999, 1984.8600000000006, 8.619262949372695, 189.4037789595157, 8.261314375956001], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 179, 0, 0.0, 1304.094972067039, 682, 4591, 1312.0, 1390.0, 1454.0, 2213.399999999966, 0.3084542307341039, 9.542094295987683, 0.56539901473429], "isController": false}, {"data": ["POST Checkout-0", 179, 0, 0.0, 683.4916201117321, 338, 3162, 682.0, 737.0, 774.0, 1313.1999999999737, 0.3087905244436164, 0.49606688312192393, 0.30637809847140063], "isController": false}, {"data": ["POST Checkout-1", 179, 0, 0.0, 620.3296089385473, 327, 1428, 630.0, 665.0, 683.0, 945.5999999999931, 0.31014467642727195, 9.096146271008404, 0.2607759437537902], "isController": false}, {"data": ["GET Login", 20, 0, 0.0, 728.9, 529, 1486, 698.0, 819.7000000000002, 1453.0999999999995, 1486.0, 0.6811989100817438, 11.725402333106267, 0.08248893051771117], "isController": false}, {"data": ["GET Katalog", 2, 0, 0.0, 668.5, 638, 699, 668.5, 699.0, 699.0, 699.0, 0.13499831252109348, 3.814361500168748, 0.11285015187310159], "isController": false}, {"data": ["POST Login-0", 20, 0, 0.0, 1357.1499999999999, 1053, 2582, 1155.0, 2362.1000000000004, 2572.1499999999996, 2582.0, 0.6673117346768542, 1.0622247339094457, 0.6730464448967335], "isController": false}, {"data": ["POST Login-1", 20, 0, 0.0, 1177.5500000000002, 696, 2805, 823.0, 2411.0000000000005, 2786.2499999999995, 2805.0, 0.7084661707403471, 12.176416378852284, 0.5936171625929861], "isController": false}, {"data": ["POST Tambah Keranjang-1", 181, 0, 0.0, 601.6961325966852, 321, 720, 610.0, 653.8, 676.7, 717.54, 0.30831286431167876, 8.752734134130574, 0.2697737562727189], "isController": false}, {"data": ["POST Login-2", 2, 0, 0.0, 816.0, 650, 982, 816.0, 982.0, 982.0, 982.0, 0.13070186903672723, 3.69296599300745, 0.10925859364788917], "isController": false}, {"data": ["GET Order Items", 3145, 0, 0.0, 586.4963434022258, 288, 784, 593.0, 630.0, 647.0, 721.1599999999999, 5.333039408532863, 109.63843275198398, 4.744530176927186], "isController": false}, {"data": ["POST Tambah Keranjang-0", 181, 0, 0.0, 558.7734806629836, 299, 728, 568.0, 603.6, 631.9, 718.98, 0.30833282228445663, 0.4877988145369556, 0.3233881358725648], "isController": false}, {"data": ["Checkout", 181, 0, 0.0, 2473.20994475138, 1334, 5802, 2491.0, 2633.6, 2680.9, 3826.6200000000163, 0.30731250965657403, 18.612247247133592, 1.1482983020771609], "isController": true}, {"data": ["POST Login", 20, 0, 0.0, 2617.3500000000004, 1814, 4262, 1999.0, 3996.5, 4248.95, 4262.0, 0.6493717328484692, 14.029219698691517, 1.2533381765641742], "isController": false}, {"data": ["GET Report", 827, 0, 0.0, 816.4304715840383, 290, 16365, 598.0, 639.2, 704.7999999999997, 9243.800000000017, 1.4052389755858845, 42.99669056769446, 1.1939042077731636], "isController": false}, {"data": ["POST Tambah Keranjang", 181, 0, 0.0, 1160.779005524862, 637, 1423, 1178.0, 1248.0, 1275.7, 1383.6400000000003, 0.30801065955122336, 9.231443939826459, 0.5925595696444433], "isController": false}, {"data": ["Cari Order Items", 3156, 0, 0.0, 586.210709759189, 0, 3030, 593.0, 630.0, 648.0, 725.0, 5.335686716067416, 109.31053081714114, 4.730340439023379], "isController": true}, {"data": ["Laporan Bulanan", 830, 0, 0.0, 816.5783132530115, 0, 16365, 598.0, 639.9, 709.1499999999995, 9224.599999999962, 1.403480292938465, 42.787664185000686, 1.1881000987931762], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 5156, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
