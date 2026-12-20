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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5088050314465409, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4375, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.53125, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.5625, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.6, 500, 1500, "GET Login"], "isController": false}, {"data": [0.5, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.4, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.5513307984790875, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "Checkout"], "isController": true}, {"data": [0.05, 500, 1500, "POST Login"], "isController": false}, {"data": [0.38461538461538464, 500, 1500, "GET Report"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.5594795539033457, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.3867924528301887, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 466, 0, 0.0, 859.5472103004286, 0, 13193, 603.0, 1217.1000000000001, 1937.6999999999978, 8798.149999999983, 3.907003261425469, 81.40158894930119, 3.7437092845824287], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 16, 0, 0.0, 1315.3124999999998, 800, 1567, 1330.0, 1531.3, 1567.0, 1567.0, 0.1572388851763041, 4.865019476738472, 0.2882201049569559], "isController": false}, {"data": ["POST Checkout-0", 16, 0, 0.0, 675.6875, 414, 743, 688.5, 738.8, 743.0, 743.0, 0.15822471865667215, 0.25417935760764226, 0.1569885880421669], "isController": false}, {"data": ["POST Checkout-1", 16, 0, 0.0, 639.0625000000001, 386, 823, 636.5, 823.0, 823.0, 823.0, 0.15839702213598383, 4.646396436809488, 0.13318343365144736], "isController": false}, {"data": ["GET Login", 10, 0, 0.0, 619.5, 416, 701, 658.0, 699.7, 701.0, 701.0, 0.35824317546750734, 6.166400596474887, 0.04338100952926847], "isController": false}, {"data": ["GET Katalog", 1, 0, 0.0, 615.0, 615, 615, 615.0, 615.0, 615.0, 615.0, 1.6260162601626016, 45.94289888211382, 1.359247967479675], "isController": false}, {"data": ["POST Login-0", 10, 0, 0.0, 1009.5, 667, 1183, 1095.0, 1177.9, 1183.0, 1183.0, 0.349088878028346, 0.5556785851427773, 0.3518843163094324], "isController": false}, {"data": ["POST Login-1", 10, 0, 0.0, 1020.9000000000001, 589, 2198, 863.0, 2132.4, 2198.0, 2198.0, 0.35082795397137245, 6.034309329392365, 0.2939554536205445], "isController": false}, {"data": ["POST Tambah Keranjang-1", 17, 0, 0.0, 589.5882352941177, 352, 653, 616.0, 651.4, 653.0, 653.0, 0.15894683695794454, 4.512316992001234, 0.13907848233820147], "isController": false}, {"data": ["GET Order Items", 263, 0, 0.0, 574.2471482889733, 322, 738, 591.0, 633.6, 647.8, 679.3600000000004, 2.3238553024546276, 47.69810686973156, 2.067414238804849], "isController": false}, {"data": ["POST Login-2", 1, 0, 0.0, 619.0, 619, 619, 619.0, 619.0, 619.0, 619.0, 1.6155088852988693, 45.64601423667205, 1.3504644588045234], "isController": false}, {"data": ["POST Tambah Keranjang-0", 17, 0, 0.0, 547.4705882352941, 380, 607, 562.0, 604.6, 607.0, 607.0, 0.15902564054592566, 0.2515926680994565, 0.1667905644007072], "isController": false}, {"data": ["Checkout", 17, 0, 0.0, 2495.352941176471, 2022, 3239, 2471.0, 2858.9999999999995, 3239.0, 3239.0, 0.15562777498054653, 9.196235467112189, 0.5678876104270609], "isController": true}, {"data": ["POST Login", 10, 0, 0.0, 2093.3, 1479, 3264, 2051.0, 3181.0000000000005, 3264.0, 3264.0, 0.33786066626123384, 7.303696354061086, 0.6518995160145956], "isController": false}, {"data": ["GET Report", 52, 0, 0.0, 2153.1538461538457, 527, 13193, 590.0, 8143.400000000003, 9935.849999999995, 13193.0, 0.46773105464357995, 14.289039661569598, 0.3973886890038228], "isController": false}, {"data": ["POST Tambah Keranjang", 17, 0, 0.0, 1137.5294117647059, 732, 1257, 1197.0, 1237.0, 1257.0, 1257.0, 0.15811306013876747, 4.738795916730222, 0.3041823520247772], "isController": false}, {"data": ["Cari Order Items", 269, 0, 0.0, 569.9182156133829, 0, 2849, 590.0, 634.0, 648.5, 708.6000000000005, 2.341431145386336, 46.986913635789946, 2.036588465731545], "isController": true}, {"data": ["Laporan Bulanan", 53, 0, 0.0, 2141.3584905660373, 0, 13193, 591.0, 8041.200000000002, 9884.299999999997, 13193.0, 0.4669891535160759, 13.997197927405216, 0.3892723560043351], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 466, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
