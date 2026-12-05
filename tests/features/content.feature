@content
Feature: Pagination and breadcrumb
  The current page of a pagination and of a breadcrumb, a pagination's disabled links and a
  breadcrumb's trail, as Bulma's classes and the ARIA of the page mark them.

  Background:
    Given I am on "/pagination.html"

  @critical
  Scenario: A pagination and its links
    Then the current page of the pagination should be "1"
    And the current page of the "Notes pages" pagination should be "Page 1"
    And the "Previous" link of the pagination should be disabled
    And the "Next" link of the pagination should not be disabled
    And the "2" link of the "Notes pages" pagination should not be disabled

  Scenario: A breadcrumb and its trail
    Then the current page of the breadcrumb should be "Winter"
    And the "Where you are" breadcrumb should read "Station > Notes > Winter"
    And the breadcrumb should read "Station / Notes / Winter"
